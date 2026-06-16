import { SYSTEM_ROLE_IDS } from '@saas-forge/contracts/access';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import { toPublicEmail } from '../../../common/utils/user-util';

type UserAccessSnapshotUserInfo =
  | {
      email: string | null;
      image: string | null;
      name: string | null;
      phoneNumber: string | null;
    }
  | undefined;

type UserAccessSnapshotRow = {
  roleCode: string;
  roleCreatedAt: string;
  permissionCode: string | null;
  roleDescription: string | null;
  roleId: string;
  roleIsSystem: boolean;
  roleName: string;
  roleRank: number;
  roleType: string;
  userRoleId: string;
};

export function buildUserAccessSnapshot(
  userId: string,
  userInfo: UserAccessSnapshotUserInfo,
  accessRows: UserAccessSnapshotRow[],
): UserAccessSnapshotResponseDto {
  const permissionSet = new Set<string>();
  const roleMap = new Map<
    string,
    UserAccessSnapshotResponseDto['roles'][number]
  >();
  let isSuperAdmin = false;
  let maxRoleRank = 0;

  for (const row of accessRows) {
    if (row.roleId === SYSTEM_ROLE_IDS.SUPER_ADMIN) {
      isSuperAdmin = true;
    }

    maxRoleRank = Math.max(maxRoleRank, row.roleRank);
    roleMap.set(row.roleId, {
      userRoleId: row.userRoleId,
      roleId: row.roleId,
      name: row.roleName,
      code: row.roleCode,
      rank: row.roleRank,
      description: row.roleDescription,
      type: row.roleType,
      isSystem: row.roleIsSystem,
      createdAt: row.roleCreatedAt,
    });

    if (row.permissionCode) {
      permissionSet.add(row.permissionCode);
    }
  }

  return {
    userId,
    name: userInfo?.name ?? '',
    email: toPublicEmail(userInfo?.email),
    phoneNumber: userInfo?.phoneNumber ?? '',
    image: userInfo?.image ?? '',
    roles: [...roleMap.values()].sort((left, right) => left.rank - right.rank),
    permissions: [...permissionSet],
    isSuperAdmin,
    maxRoleRank,
  };
}
