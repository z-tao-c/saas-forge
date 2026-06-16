import { HttpStatus, Injectable } from '@nestjs/common';
import type {
  PaginatedResponseDto,
  ParsedPaginationQueryRequestDto,
} from '@saas-forge/contracts';
import type {
  CreateRoleRequest,
  DeleteRoleRequest,
  QueryRolesRequest,
  ReorderRolesRequest,
  RoleListItemDto,
  RolePermissionDto,
  RoleTreeNodeDto,
  UpdateRoleRequest,
} from '@saas-forge/contracts/access/role';
import type { ReplaceRolePermissionsRequest } from '@saas-forge/contracts/access/permission';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import { ROLE_SORT_ORDER_STEP } from '@saas-forge/contracts/access/role';
import { createPaginationMeta } from '@saas-forge/contracts';
import {
  getDatabase,
  permission,
  role,
  rolePermission,
  userRole,
  type DatabaseQueryClient,
} from '@saas-forge/database';
import {
  and,
  asc,
  count,
  eq,
  ilike,
  inArray,
  isNull,
  notInArray,
  or,
  sql,
} from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import { getRequiredAccessContext } from '../../../common/context/access-context';
import { throwAppError } from '../../../common/errors/app-error.exception';
import { assertRoleRankManageableByCaller } from '../authorization/policies/permission-rank.policy';
import {
  buildRoleTree,
  normalizeOptionalText,
  toRoleTreeNodeDto,
} from './role.mapper';
import { UserAccessSnapshotService } from '../snapshots/user-access-snapshot.service';
import { addAuditRuntimeContext } from '../../audit/context/audit-runtime-context';
import { diffObject } from '../../../common/utils/audit-diff.util';

@Injectable()
export class RoleService {
  constructor(
    private readonly userAccessSnapshotService: UserAccessSnapshotService,
  ) {}

  async queryRoleTree(): Promise<RoleTreeNodeDto[]> {
    const db = getDatabase().db;
    const roles = await db
      .select({
        id: role.id,
        name: role.name,
        code: role.code,
        parentId: role.parentId,
        rank: role.rank,
        sortOrder: role.sortOrder,
        description: role.description,
        type: role.type,
        isSystem: role.isSystem,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
      })
      .from(role)
      .orderBy(asc(role.parentId), asc(role.sortOrder), asc(role.createdAt));

    return buildRoleTree(roles);
  }

  async queryRoles(
    payload: ParsedPaginationQueryRequestDto<QueryRolesRequest>,
  ): Promise<PaginatedResponseDto<RoleListItemDto>> {
    const db = getDatabase().db;
    const keyword = payload.keyword?.trim();
    const where = keyword
      ? or(
          ilike(role.name, `%${keyword}%`),
          ilike(role.code, `%${keyword}%`),
          ilike(role.description, `%${keyword}%`),
        )
      : undefined;
    const offset = (payload.page - 1) * payload.pageSize;

    const [roles, totalRows] = await Promise.all([
      db
        .select({
          id: role.id,
          name: role.name,
          code: role.code,
          rank: role.rank,
          description: role.description,
          type: role.type,
          isSystem: role.isSystem,
        })
        .from(role)
        .where(where)
        .orderBy(asc(role.rank), asc(role.sortOrder), asc(role.code))
        .limit(payload.pageSize)
        .offset(offset),
      db
        .select({ value: count() })
        .from(role)
        .where(where)
        .then((items) => items[0]?.value ?? 0),
    ]);

    return {
      items: roles,
      ...createPaginationMeta(
        Number(totalRows),
        payload.page,
        payload.pageSize,
      ),
    };
  }

  async createRole(payload: CreateRoleRequest): Promise<RoleTreeNodeDto> {
    const caller = getRequiredAccessContext();
    assertRoleRankManageableByCaller(caller.maxRoleRank, payload.rank);
    const db = getDatabase().db;

    return db.transaction(async (tx) => {
      await assertRoleCodeAvailable(payload.code, undefined, tx);

      if (payload.parentId) {
        const parentRole = await assertParentRoleExists(payload.parentId, tx);
        assertRoleRankManageableByCaller(caller.maxRoleRank, parentRole.rank);
      }

      const now = new Date().toISOString();
      const parentId = normalizeOptionalText(payload.parentId);
      const sortOrder = await getNextRoleSortOrder(parentId, tx);
      const id = uuidv7();
      const createdRole = (
        await tx
          .insert(role)
          .values({
            id: id,
            name: payload.name,
            code: payload.code,
            parentId,
            rank: payload.rank,
            sortOrder,
            description: normalizeOptionalText(payload.description),
            type: 'custom',
            isSystem: false,
            createdAt: now,
            updatedAt: now,
          })
          .returning()
      )[0]!;

      if (parentId) {
        await inheritParentPermissions(createdRole.id, parentId, now, tx);
      }
      addAuditRuntimeContext({
        resourceId: id,
      });
      return toRoleTreeNodeDto(createdRole);
    });
  }

  async updateRole(
    roleId: string,
    payload: UpdateRoleRequest,
  ): Promise<RoleTreeNodeDto> {
    const caller = getRequiredAccessContext();
    const db = getDatabase().db;
    return db.transaction(async (tx) => {
      const [currentRole] = await tx
        .select()
        .from(role)
        .where(eq(role.id, roleId))
        .limit(1);

      if (!currentRole) {
        throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_NOT_FOUND, {
          roleId,
        });
      }

      addAuditRuntimeContext({
        metadata: diffObject(currentRole, payload, {
          summaryFields: ['description'],
        }),
      });
      if (currentRole.isSystem) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.SYSTEM_ROLE_UPDATE_FORBIDDEN,
        );
      }

      assertRoleRankManageableByCaller(caller.maxRoleRank, currentRole.rank);
      assertRoleRankManageableByCaller(caller.maxRoleRank, payload.rank);
      await assertRoleCodeAvailable(payload.code, roleId, tx);

      if (payload.parentId) {
        if (payload.parentId === roleId) {
          throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_PARENT_SELF);
        }

        const parentRole = await assertParentRoleExists(payload.parentId, tx);
        assertRoleRankManageableByCaller(caller.maxRoleRank, parentRole.rank);
        await assertNoCircularRoleRelationship(roleId, payload.parentId, tx);
      }

      const updatedRole = (
        await tx
          .update(role)
          .set({
            name: payload.name,
            code: payload.code,
            parentId: normalizeOptionalText(payload.parentId),
            rank: payload.rank,
            description: normalizeOptionalText(payload.description),
            updatedAt: new Date().toISOString(),
          })
          .where(eq(role.id, roleId))
          .returning()
      )[0]!;

      if (currentRole.rank !== updatedRole.rank) {
        await this.invalidateUserAccessSnapshotCacheByRoleIds([roleId], tx);
      }

      return toRoleTreeNodeDto(updatedRole);
    });
  }

  async deleteRole(
    roleId: string,
    payload: DeleteRoleRequest,
  ): Promise<RoleTreeNodeDto> {
    const caller = getRequiredAccessContext();
    const db = getDatabase().db;

    return db.transaction(async (tx) => {
      const [currentRole] = await tx
        .select()
        .from(role)
        .where(eq(role.id, roleId))
        .limit(1);

      if (!currentRole) {
        throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_NOT_FOUND, {
          roleId,
        });
      }
      if (currentRole.isSystem) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.SYSTEM_ROLE_DELETE_FORBIDDEN,
        );
      }

      assertRoleRankManageableByCaller(caller.maxRoleRank, currentRole.rank);
      await assertRoleCanBeDeleted(roleId, payload.deleteBoundPermissions, tx);

      if (payload.deleteBoundPermissions) {
        await tx
          .delete(rolePermission)
          .where(eq(rolePermission.roleId, roleId));
      }

      const [deletedRole] = await tx
        .delete(role)
        .where(eq(role.id, roleId))
        .returning();
      if (!deletedRole) {
        throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_DELETE_FAILED);
      }

      return toRoleTreeNodeDto(deletedRole);
    });
  }

  async reorderRoles(payload: ReorderRolesRequest): Promise<RoleTreeNodeDto[]> {
    const db = getDatabase().db;

    return db.transaction(async (tx) => {
      const uniqueRoleIds = [...new Set(payload.roleIds)];
      if (uniqueRoleIds.length !== payload.roleIds.length) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.ROLE_REORDER_DUPLICATE_ID,
        );
      }

      const siblingRoles = await tx
        .select()
        .from(role)
        .where(
          payload.parentId
            ? eq(role.parentId, payload.parentId)
            : isNull(role.parentId),
        )
        .orderBy(asc(role.sortOrder), asc(role.createdAt));

      if (siblingRoles.length !== payload.roleIds.length) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.ROLE_REORDER_MISSING_SIBLING,
        );
      }

      const siblingIdSet = new Set(siblingRoles.map((item) => item.id));
      const hasInvalidRole = payload.roleIds.some(
        (roleId) => !siblingIdSet.has(roleId),
      );
      if (hasInvalidRole) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.ROLE_REORDER_PARENT_MISMATCH,
        );
      }

      const updatedRoles: Array<typeof role.$inferSelect> = [];
      const now = new Date().toISOString();

      for (const [index, roleId] of payload.roleIds.entries()) {
        const [updatedRole] = await tx
          .update(role)
          .set({
            sortOrder: (index + 1) * ROLE_SORT_ORDER_STEP,
            updatedAt: now,
          })
          .where(eq(role.id, roleId))
          .returning();

        if (!updatedRole) {
          throwAppError(
            HttpStatus.BAD_REQUEST,
            ERROR_CODES.ROLE_REORDER_FAILED,
          );
        }
        updatedRoles.push(updatedRole);
      }

      return updatedRoles.map(toRoleTreeNodeDto);
    });
  }

  async replaceRolePermissions(
    roleId: string,
    payload: ReplaceRolePermissionsRequest,
  ): Promise<RolePermissionDto> {
    const permissionIdSet = new Set(payload.permissionIds);
    const permissionIds = [...permissionIdSet];
    if (permissionIds.length !== payload.permissionIds.length) {
      throwAppError(
        HttpStatus.BAD_REQUEST,
        ERROR_CODES.PERMISSION_DUPLICATE_ID,
      );
    }

    const caller = getRequiredAccessContext();
    const db = getDatabase().db;

    return db.transaction(async (tx) => {
      const targetRole = await assertRoleExists(roleId, tx);
      assertRoleRankManageableByCaller(caller.maxRoleRank, targetRole.rank);

      if (permissionIds.length > 0) {
        await assertPermissionsExist(permissionIds, tx);
      }

      const currentRelations = await tx
        .select({
          id: rolePermission.id,
          permissionId: rolePermission.permissionId,
          isProtected: rolePermission.isProtected,
        })
        .from(rolePermission)
        .where(eq(rolePermission.roleId, roleId));

      const protectedRemoval = currentRelations.find(
        (item) => item.isProtected && !permissionIdSet.has(item.permissionId),
      );
      if (protectedRemoval) {
        throwAppError(
          HttpStatus.BAD_REQUEST,
          ERROR_CODES.ROLE_PERMISSION_PROTECTED,
        );
      }

      const affectedUserIds = await queryUserIdsByRoleIds([roleId], tx);

      const dbPermissionIds = (
        await tx
          .selectDistinct({ permissionId: rolePermission.permissionId })
          .from(rolePermission)
          .where(eq(rolePermission.roleId, roleId))
      ).map((item) => item.permissionId);
      addAuditRuntimeContext({
        metadata: diffObject(
          { permissionIds: dbPermissionIds },
          { permissionIds: permissionIds },
        ),
      });
      if (permissionIds.length > 0) {
        await tx
          .delete(rolePermission)
          .where(
            and(
              eq(rolePermission.roleId, roleId),
              notInArray(rolePermission.permissionId, permissionIds),
            ),
          );
      } else {
        await tx
          .delete(rolePermission)
          .where(eq(rolePermission.roleId, roleId));
      }

      const currentPermissionIdSet = new Set(
        currentRelations.map((item) => item.permissionId),
      );
      const missingPermissionIds = permissionIds.filter(
        (permissionId) => !currentPermissionIdSet.has(permissionId),
      );

      if (missingPermissionIds.length > 0) {
        const now = new Date().toISOString();
        await tx.insert(rolePermission).values(
          missingPermissionIds.map((permissionId) => ({
            id: uuidv7(),
            roleId,
            permissionId,
            isSystem: false,
            isProtected: false,
            createdAt: now,
            updatedAt: now,
          })),
        );
      }

      await this.userAccessSnapshotService.invalidate(affectedUserIds);

      return queryRolePermissionsByClient(roleId, tx);
    });
  }

  private async invalidateUserAccessSnapshotCacheByRoleIds(
    roleIds: string[],
    client: DatabaseQueryClient,
  ) {
    const userIds = await queryUserIdsByRoleIds(roleIds, client);
    await this.userAccessSnapshotService.invalidate(userIds);
  }
}

async function getNextRoleSortOrder(
  parentId: string | null,
  tx: DatabaseQueryClient,
) {
  const [result] = await tx
    .select({ maxSortOrder: sql<number>`coalesce(max(${role.sortOrder}), 0)` })
    .from(role)
    .where(parentId ? eq(role.parentId, parentId) : isNull(role.parentId));

  return Number(result?.maxSortOrder ?? 0) + ROLE_SORT_ORDER_STEP;
}

async function queryRolePermissionsByClient(
  roleId: string,
  client: DatabaseQueryClient,
): Promise<RolePermissionDto> {
  const permissions = await client
    .select({
      id: rolePermission.permissionId,
      code: permission.code,
      category: permission.category,
      createAt: permission.createdAt,
      updateAt: permission.updatedAt,
    })
    .from(rolePermission)
    .innerJoin(permission, eq(rolePermission.permissionId, permission.id))
    .where(eq(rolePermission.roleId, roleId))
    .orderBy(asc(permission.category), asc(permission.code));

  return {
    roleId,
    permissions,
  };
}

async function assertRoleExists(roleId: string, tx: DatabaseQueryClient) {
  const [currentRole] = await tx
    .select({ id: role.id, rank: role.rank })
    .from(role)
    .where(eq(role.id, roleId))
    .limit(1);

  if (!currentRole) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_NOT_FOUND, {
      roleId,
    });
  }

  return currentRole;
}

async function assertPermissionsExist(
  permissionIds: string[],
  tx: DatabaseQueryClient,
) {
  const rows = await tx
    .select({ id: permission.id })
    .from(permission)
    .where(inArray(permission.id, permissionIds));
  const existingPermissionIdSet = new Set(rows.map((item) => item.id));
  const missingPermissionId = permissionIds.find(
    (permissionId) => !existingPermissionIdSet.has(permissionId),
  );

  if (missingPermissionId) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.PERMISSION_NOT_FOUND, {
      permissionId: missingPermissionId,
    });
  }
}

async function assertRoleCodeAvailable(
  code: string,
  currentRoleId: string | undefined,
  tx: DatabaseQueryClient,
) {
  const [duplicateRole] = await tx
    .select({ id: role.id })
    .from(role)
    .where(eq(role.code, code))
    .limit(1);
  if (duplicateRole && duplicateRole.id !== currentRoleId) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_CODE_EXISTS, {
      code,
    });
  }
}

async function inheritParentPermissions(
  roleId: string,
  parentId: string,
  now: string,
  tx: DatabaseQueryClient,
) {
  const parentPermissions = await tx
    .select({ permissionId: rolePermission.permissionId })
    .from(rolePermission)
    .where(eq(rolePermission.roleId, parentId));

  if (parentPermissions.length === 0) return;

  await tx.insert(rolePermission).values(
    parentPermissions.map((item) => ({
      id: uuidv7(),
      roleId,
      permissionId: item.permissionId,
      isSystem: false,
      isProtected: false,
      createdAt: now,
      updatedAt: now,
    })),
  );
}

async function assertRoleCanBeDeleted(
  roleId: string,
  deleteBoundPermissions: boolean,
  tx: DatabaseQueryClient,
) {
  const [childRole] = await tx
    .select({ id: role.id })
    .from(role)
    .where(eq(role.parentId, roleId))
    .limit(1);
  if (childRole) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_HAS_CHILDREN);
  }

  const [boundPermission] = await tx
    .select({ id: rolePermission.id })
    .from(rolePermission)
    .where(eq(rolePermission.roleId, roleId))
    .limit(1);
  if (boundPermission && !deleteBoundPermissions) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_HAS_PERMISSIONS);
  }

  const [boundUser] = await tx
    .select({ id: userRole.id })
    .from(userRole)
    .where(eq(userRole.roleId, roleId))
    .limit(1);
  if (boundUser) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_BOUND_TO_USERS);
  }
}

async function assertParentRoleExists(
  parentId: string,
  tx: DatabaseQueryClient,
) {
  const [parentRole] = await tx
    .select({ id: role.id, rank: role.rank })
    .from(role)
    .where(eq(role.id, parentId))
    .limit(1);

  if (!parentRole) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.ROLE_PARENT_NOT_FOUND, {
      parentId,
    });
  }
  return parentRole;
}

async function assertNoCircularRoleRelationship(
  roleId: string,
  parentId: string,
  tx: DatabaseQueryClient,
) {
  let currentParentId: string | null = parentId;
  while (currentParentId) {
    if (currentParentId === roleId) {
      throwAppError(
        HttpStatus.BAD_REQUEST,
        ERROR_CODES.ROLE_CIRCULAR_RELATIONSHIP,
      );
    }

    const [parentRole] = await tx
      .select({ parentId: role.parentId })
      .from(role)
      .where(eq(role.id, currentParentId))
      .limit(1);

    currentParentId = parentRole?.parentId ?? null;
  }
}

async function queryUserIdsByRoleIds(
  roleIds: string[],
  client: DatabaseQueryClient,
) {
  const uniqueRoleIds = [...new Set(roleIds)];
  if (uniqueRoleIds.length === 0) return [];

  const rows = await client
    .selectDistinct({ userId: userRole.userId })
    .from(userRole)
    .where(inArray(userRole.roleId, uniqueRoleIds));

  return rows.map((item) => item.userId);
}
