import { HttpStatus, Injectable } from '@nestjs/common';
import type {
  BatchUpdateUserStatusRequest,
  QueryUsersRequest,
  ReplaceUserRolesRequest,
  SuperAdminRemovalCheckDto,
  UpdateUserStatusRequest,
  UserListItemDto,
  UserStatusBatchUpdateResultDto,
  UserStatusUpdateResultDto,
  UserRoleAccessDto,
} from '@saas-forge/contracts/access/user';
import type {
  PaginatedResponseDto,
  ParsedPaginationQueryRequestDto,
} from '@saas-forge/contracts';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import {
  getDatabase,
  permission,
  role,
  rolePermission,
  user,
  userRole,
  type DatabaseQueryClient,
} from '@saas-forge/database';
import { SYSTEM_ROLE_IDS } from '@saas-forge/contracts/access';
import { createPaginationMeta } from '@saas-forge/contracts';
import {
  and,
  asc,
  count,
  eq,
  ilike,
  inArray,
  notInArray,
  or,
  sql,
} from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import { getRequiredAccessContext } from '../../../common/context/access-context';
import { throwAppError } from '../../../common/errors/app-error.exception';
import { buildUserRoleAccess } from './user-role-access.mapper';
import { UserAccessSnapshotService } from '../snapshots/user-access-snapshot.service';
import {
  addAuditRuntimeContext,
  removeAuditRuntimeMetadata,
} from '../../audit/context/audit-runtime-context';
import { toPublicEmail } from '../../../common/utils/user-util';
import { diffObject } from '../../../common/utils/audit-diff.util';

@Injectable()
export class UserService {
  constructor(
    private readonly userAccessSnapshotService: UserAccessSnapshotService,
  ) { }

  async queryUsers(
    payload: ParsedPaginationQueryRequestDto<QueryUsersRequest>,
  ): Promise<PaginatedResponseDto<UserListItemDto>> {
    const db = getDatabase().db;
    const keyword = payload.keyword?.trim();
    const roleId = payload.roleId?.trim();
    const roleFilteredUserIds = roleId
      ? await db
        .select({ userId: userRole.userId })
        .from(userRole)
        .where(eq(userRole.roleId, roleId))
        .then((items) => items.map((item) => item.userId))
      : undefined;

    if (roleFilteredUserIds && roleFilteredUserIds.length === 0) {
      return {
        items: [],
        ...createPaginationMeta(0, payload.page, payload.pageSize),
      };
    }

    const filters = [
      keyword
        ? or(
          ilike(user.name, `%${keyword}%`),
          ilike(user.id, `%${keyword}%`),
          ilike(user.email, `%${keyword}%`),
          ilike(user.phoneNumber, `%${keyword}%`),
        )
        : undefined,
      payload.status ? eq(user.status, payload.status) : undefined,
      roleFilteredUserIds ? inArray(user.id, roleFilteredUserIds) : undefined,
    ].filter(Boolean);
    const where = filters.length ? and(...filters) : undefined;
    const offset = (payload.page - 1) * payload.pageSize;

    const [rows, totalRows] = await Promise.all([
      db
        .select({
          id: user.id,
          name: user.name,
          email: user.email,
          phoneNumber: user.phoneNumber,
          image: user.image,
          status: user.status,
          lockedUntil: user.lockedUntil,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        })
        .from(user)
        .where(where)
        .orderBy(asc(user.createdAt), asc(user.id))
        .limit(payload.pageSize)
        .offset(offset),
      db
        .select({ value: count() })
        .from(user)
        .where(where)
        .then((items) => items[0]?.value ?? 0),
    ]);

    const roleSummaryMap = await queryUserRoleSummaries(
      rows.map((item) => item.id),
    );

    return {
      items: rows.map((item) => toUserListItem(item, roleSummaryMap)),
      ...createPaginationMeta(
        Number(totalRows),
        payload.page,
        payload.pageSize,
      ),
    };
  }

  async queryUserRoleAccess(userId: string): Promise<UserRoleAccessDto> {
    return queryUserRoleAccessByClient(userId, getDatabase().db);
  }

  async querySuperAdminRemovalCheck(
    userId: string,
  ): Promise<SuperAdminRemovalCheckDto> {
    const db = getDatabase().db;
    await assertUserExists(userId, db);
    const targetHasSuperAdmin = await userHasRole(
      userId,
      SYSTEM_ROLE_IDS.SUPER_ADMIN,
      db,
    );
    const superAdminUserCount = await querySuperAdminUserCount(db);
    const isOnlySuperAdmin = targetHasSuperAdmin && superAdminUserCount <= 1;

    return {
      canRemove: !isOnlySuperAdmin,
      isOnlySuperAdmin,
      superAdminUserCount,
    };
  }

  async assignDefaultRole(userId: string) {
    const db = getDatabase().db;
    await db.insert(userRole).values({
      id: uuidv7(),
      userId: userId,
      roleId: SYSTEM_ROLE_IDS.MEMBER,
    });
  }

  async replaceUserRoles(
    userId: string,
    payload: ReplaceUserRolesRequest,
  ): Promise<UserRoleAccessDto> {
    const caller = getRequiredAccessContext();
    const db = getDatabase().db;

    return db.transaction(async (tx) => {
      await assertUserExists(userId, tx);
      if (caller.maxRoleRank <= 0) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.CALLER_ROLE_RANK_NOT_FOUND,
        );
      }

      const targetMaxRoleRank = await queryUserMaxRoleRank(userId, tx);
      if (targetMaxRoleRank > caller.maxRoleRank) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.USER_ROLE_TARGET_RANK_EXCEEDS_CALLER,
          {
            maxRank: caller.maxRoleRank,
          },
        );
      }

      const roleIds = [...new Set(payload.roleIds)];
      if (roleIds.length !== payload.roleIds.length) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.USER_ROLE_DUPLICATE_ID,
        );
      }

      if (roleIds.length > 0) {
        const selectedRoles = await assertRolesExist(roleIds, tx);
        const highRankRole = selectedRoles.find(
          (item) => item.rank > caller.maxRoleRank,
        );
        if (highRankRole) {
          throwAppError(
            HttpStatus.BAD_REQUEST,
            ERROR_CODES.ROLE_RANK_EXCEEDS_CALLER,
            {
              maxRank: caller.maxRoleRank,
            },
          );
        }
      }

      const currentRelations = await tx
        .select({ roleId: userRole.roleId })
        .from(userRole)
        .where(eq(userRole.userId, userId));
      const currentRoleIdSet = new Set(
        currentRelations.map((item) => item.roleId),
      );
      const removesSuperAdmin =
        currentRoleIdSet.has(SYSTEM_ROLE_IDS.SUPER_ADMIN) &&
        !roleIds.includes(SYSTEM_ROLE_IDS.SUPER_ADMIN);

      if (removesSuperAdmin) {
        await assertSuperAdminRemovalAllowed(tx);
      }

      if (roleIds.length > 0) {
        await tx
          .delete(userRole)
          .where(
            and(
              eq(userRole.userId, userId),
              notInArray(userRole.roleId, roleIds),
            ),
          );
      } else {
        await tx.delete(userRole).where(eq(userRole.userId, userId));
      }

      const missingRoleIds = roleIds.filter(
        (roleId) => !currentRoleIdSet.has(roleId),
      );
      if (missingRoleIds.length > 0) {
        const now = new Date().toISOString();
        await tx.insert(userRole).values(
          missingRoleIds.map((roleId) => ({
            id: uuidv7(),
            userId,
            roleId,
            createdAt: now,
            updatedAt: now,
          })),
        );
      }

      await this.userAccessSnapshotService.invalidate([caller.userId, userId]);
      addAuditRuntimeContext({
        metadata: diffObject(
          { roleIds: currentRelations.map((item) => item.roleId) },
          { roleIds: roleIds },
        ),
      });
      return queryUserRoleAccessByClient(userId, tx);
    });
  }

  async updateUserStatus(
    userId: string,
    payload: UpdateUserStatusRequest,
  ): Promise<UserStatusUpdateResultDto> {
    addAuditRuntimeContext({
      reason: payload.reason,
    });
    const caller = getRequiredAccessContext();
    const db = getDatabase().db;
    return db.transaction(async (tx) => {
      return updateUserStatusByClient(
        userId,
        payload,
        caller.userId,
        caller.maxRoleRank,
        tx,
      );
    });
  }

  async batchUpdateUserStatus(
    payload: BatchUpdateUserStatusRequest,
  ): Promise<UserStatusBatchUpdateResultDto> {
    addAuditRuntimeContext({
      reason: payload.reason,
    });
    const userIds = [...new Set(payload.userIds)];
    if (userIds.length !== payload.userIds.length) {
      throwAppError(
        HttpStatus.BAD_REQUEST,
        ERROR_CODES.USER_STATUS_DUPLICATE_ID,
      );
    }
    const caller = getRequiredAccessContext();
    const db = getDatabase().db;

    return db.transaction(async (tx) => {
      const updatedUsers: UserListItemDto[] = [];
      let changedCount = 0;

      for (const userId of userIds) {
        const result = await updateUserStatusByClient(
          userId,
          {
            action: payload.action,
            reason: payload.reason,
            lockedUntil: payload.lockedUntil,
          },
          caller.userId,
          caller.maxRoleRank,
          tx,
        );
        updatedUsers.push(result.user);
        if (result.changed) {
          changedCount += 1;
        }
      }
      removeAuditRuntimeMetadata('userId');
      return {
        users: updatedUsers,
        changedCount,
      };
    });
  }
}

async function updateUserStatusByClient(
  userId: string,
  payload: {
    action: 'enable' | 'disable' | 'lock' | 'unlock';
    reason: string;
    lockedUntil?: string | null | undefined;
  },
  operatorUserId: string,
  callerMaxRoleRank: number,
  client: DatabaseQueryClient,
): Promise<UserStatusUpdateResultDto> {
  const [targetUser] = await client
    .select({
      id: user.id,
      status: user.status,
      lockedUntil: user.lockedUntil,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!targetUser) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.USER_NOT_FOUND, {
      userId,
    });
  }

  if (isUserUnavailableAction(payload.action) && userId === operatorUserId) {
    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.USER_STATUS_SELF_UNAVAILABLE_ACTION,
    );
  }

  const targetMaxRoleRank = await queryUserMaxRoleRank(userId, client);
  if (
    isUserUnavailableAction(payload.action) &&
    targetMaxRoleRank > callerMaxRoleRank
  ) {
    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.USER_ROLE_TARGET_RANK_EXCEEDS_CALLER,
      {
        maxRank: callerMaxRoleRank,
      },
    );
  }

  if (isUserUnavailableAction(payload.action)) {
    await assertNotLastUsableSuperAdmin(userId, targetUser.status, client);
  }

  const nextStatus = resolveNextUserStatus(
    payload.action,
    targetUser.status,
    payload.lockedUntil,
  );
  const changed =
    targetUser.status !== nextStatus.status ||
    normalizeOptionalTimestamp(targetUser.lockedUntil) !==
    normalizeOptionalTimestamp(nextStatus.lockedUntil);
  const updatedUser = changed
    ? await updateUserStatusRow(
      userId,
      nextStatus,
      payload.reason,
      operatorUserId,
      targetUser.status,
      client,
    )
    : await queryUserListItemByClient(userId, client);

  if (!updatedUser) {
    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.USER_STATUS_UPDATE_FAILED,
    );
  }

  const roleSummaryMap = await queryUserRoleSummaries([updatedUser.id]);

  return {
    user: {
      ...toUserListItem(updatedUser, roleSummaryMap),
      maxRoleRank: targetMaxRoleRank,
    },
    changed,
  };
}

async function updateUserStatusRow(
  userId: string,
  nextStatus: Pick<UserListItemDto, 'status' | 'lockedUntil'>,
  reason: string,
  operatorUserId: string,
  fromStatus: UserListItemDto['status'],
  client: DatabaseQueryClient,
) {
  const [updatedUser] = await client
    .update(user)
    .set({
      status: nextStatus.status,
      lockedUntil: nextStatus.lockedUntil,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(user.id, userId))
    .returning({
      id: user.id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      image: user.image,
      status: user.status,
      lockedUntil: user.lockedUntil,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });

  if (!updatedUser) {
    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.USER_STATUS_UPDATE_FAILED,
    );
  }

  return updatedUser;
}

async function queryUserListItemByClient(
  userId: string,
  client: DatabaseQueryClient,
) {
  const [currentUser] = await client
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      image: user.image,
      status: user.status,
      lockedUntil: user.lockedUntil,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!currentUser) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.USER_NOT_FOUND, {
      userId,
    });
  }

  return currentUser;
}

function isUserUnavailableAction(
  action: 'enable' | 'disable' | 'lock' | 'unlock',
) {
  return action === 'disable' || action === 'lock';
}

function resolveNextUserStatus(
  action: 'enable' | 'disable' | 'lock' | 'unlock',
  currentStatus: UserListItemDto['status'],
  lockedUntil?: string | null | undefined,
): Pick<UserListItemDto, 'status' | 'lockedUntil'> {
  switch (action) {
    case 'enable':
      return { status: 'active', lockedUntil: null };
    case 'disable':
      return { status: 'disabled', lockedUntil: null };
    case 'unlock':
      return { status: 'active', lockedUntil: null };
    case 'lock':
      if (currentStatus === 'disabled') {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.USER_STATUS_DISABLED_USER_CANNOT_BE_LOCKED,
        );
      }
      if (!lockedUntil) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.USER_STATUS_LOCK_EXPIRATION_REQUIRED,
        );
      }
      if (Number.isNaN(new Date(lockedUntil).getTime())) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.USER_STATUS_LOCK_EXPIRATION_INVALID,
        );
      }
      if (new Date(lockedUntil).getTime() <= Date.now()) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.USER_STATUS_LOCK_EXPIRATION_MUST_BE_FUTURE,
        );
      }
      return { status: 'locked', lockedUntil };
  }
}

function normalizeOptionalTimestamp(value?: string | null | undefined) {
  return value ?? null;
}

async function queryUserRoleAccessByClient(
  userId: string,
  client: DatabaseQueryClient,
): Promise<UserRoleAccessDto> {
  await assertUserExists(userId, client);

  const roleRows = await client
    .select({
      userRoleId: userRole.id,
      roleId: role.id,
      name: role.name,
      code: role.code,
      rank: role.rank,
      description: role.description,
      type: role.type,
      isSystem: role.isSystem,
      createdAt: userRole.createdAt,
    })
    .from(userRole)
    .innerJoin(role, eq(userRole.roleId, role.id))
    .where(eq(userRole.userId, userId))
    .orderBy(asc(role.rank), asc(role.sortOrder), asc(role.code));
  const permissionRows = await client
    .select({
      id: permission.id,
      code: permission.code,
      category: permission.category,
      createAt: permission.createdAt,
      updateAt: permission.updatedAt,
      sourceRoleId: role.id,
      sourceRoleName: role.name,
      sourceRoleCode: role.code,
      sourceRoleRank: role.rank,
    })
    .from(userRole)
    .innerJoin(role, eq(userRole.roleId, role.id))
    .innerJoin(rolePermission, eq(userRole.roleId, rolePermission.roleId))
    .innerJoin(permission, eq(rolePermission.permissionId, permission.id))
    .where(eq(userRole.userId, userId))
    .orderBy(asc(permission.category), asc(permission.code));

  return buildUserRoleAccess(userId, roleRows, permissionRows);
}

async function queryUserRoleSummaries(userIds: string[]) {
  if (userIds.length === 0) return new Map<string, UserListRole[]>();

  const rows = await getDatabase()
    .db.select({
      userId: userRole.userId,
      roleId: role.id,
      name: role.name,
      code: role.code,
      rank: role.rank,
      type: role.type,
      isSystem: role.isSystem,
    })
    .from(userRole)
    .innerJoin(role, eq(userRole.roleId, role.id))
    .where(inArray(userRole.userId, userIds))
    .orderBy(asc(role.rank), asc(role.sortOrder), asc(role.code));

  const roleMap = new Map<string, UserListRole[]>();
  for (const row of rows) {
    const roles = roleMap.get(row.userId) ?? [];
    roles.push({
      id: row.roleId,
      name: row.name,
      code: row.code,
      rank: row.rank,
      type: row.type,
      isSystem: row.isSystem,
    });
    roleMap.set(row.userId, roles);
  }

  return roleMap;
}

type UserListRole = UserListItemDto['roles'][number];

type UserListItemRow = Omit<
  UserListItemDto,
  'email' | 'roles' | 'maxRoleRank'
> & {
  email: string | null;
};

function toUserListItem(
  row: UserListItemRow,
  roleSummaryMap: Map<string, UserListRole[]>,
): UserListItemDto {
  const roles = roleSummaryMap.get(row.id) ?? [];

  return {
    ...row,
    email: toPublicEmail(row.email),
    roles,
    maxRoleRank: Math.max(0, ...roles.map((role) => role.rank)),
  };
}

async function queryUserMaxRoleRank(
  userId: string,
  client: DatabaseQueryClient,
) {
  const rows = await client
    .select({ roleRank: role.rank })
    .from(userRole)
    .innerJoin(role, eq(userRole.roleId, role.id))
    .where(eq(userRole.userId, userId));

  return Math.max(0, ...rows.map((item) => item.roleRank));
}

async function userHasRole(
  userId: string,
  roleId: string,
  client: DatabaseQueryClient,
) {
  const rows = await client
    .select({ roleId: userRole.roleId })
    .from(userRole)
    .where(and(eq(userRole.userId, userId), eq(userRole.roleId, roleId)))
    .limit(1);

  return rows.length > 0;
}

async function querySuperAdminUserCount(client: DatabaseQueryClient) {
  const [row] = await client
    .select({ value: sql<number>`count(distinct ${userRole.userId})` })
    .from(userRole)
    .where(eq(userRole.roleId, SYSTEM_ROLE_IDS.SUPER_ADMIN));

  return Number(row?.value ?? 0);
}

async function queryUsableSuperAdminUserCount(client: DatabaseQueryClient) {
  const [row] = await client
    .select({ value: sql<number>`count(distinct ${userRole.userId})` })
    .from(userRole)
    .innerJoin(user, eq(userRole.userId, user.id))
    .where(
      and(
        eq(userRole.roleId, SYSTEM_ROLE_IDS.SUPER_ADMIN),
        eq(user.status, 'active'),
      ),
    );

  return Number(row?.value ?? 0);
}

async function assertNotLastUsableSuperAdmin(
  userId: string,
  currentStatus: UserListItemDto['status'],
  client: DatabaseQueryClient,
) {
  if (currentStatus !== 'active') {
    return;
  }

  const targetHasSuperAdmin = await userHasRole(
    userId,
    SYSTEM_ROLE_IDS.SUPER_ADMIN,
    client,
  );
  if (!targetHasSuperAdmin) {
    return;
  }

  const usableSuperAdminUserCount =
    await queryUsableSuperAdminUserCount(client);
  if (usableSuperAdminUserCount <= 1) {
    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.USER_STATUS_LAST_USABLE_SUPER_ADMIN,
    );
  }
}

async function assertSuperAdminRemovalAllowed(client: DatabaseQueryClient) {
  const superAdminUserCount = await querySuperAdminUserCount(client);
  if (superAdminUserCount <= 1) {
    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.SUPER_ADMIN_ROLE_LAST_ONE,
    );
  }
}

async function assertUserExists(userId: string, client: DatabaseQueryClient) {
  const [currentUser] = await client
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!currentUser) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.USER_NOT_FOUND, {
      userId,
    });
  }
}

async function assertRolesExist(
  roleIds: string[],
  client: DatabaseQueryClient,
) {
  const rows = await client
    .select({ id: role.id, rank: role.rank })
    .from(role)
    .where(inArray(role.id, roleIds));
  const roleIdSet = new Set(rows.map((item) => item.id));
  const missingRoleId = roleIds.find((roleId) => !roleIdSet.has(roleId));
  if (missingRoleId) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_NOT_FOUND, {
      roleId: missingRoleId,
    });
  }
  return rows;
}
