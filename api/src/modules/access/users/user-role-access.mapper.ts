import type { UserRoleAccessDto } from '@saas-forge/contracts/access/user';

type UserRoleRow = UserRoleAccessDto['roles'][number];
type UserRolePermissionBaseRow = Omit<
  UserRoleAccessDto['permissions'][number],
  'sourceRoles'
>;

type UserRolePermissionRow = UserRolePermissionBaseRow & {
  sourceRoleCode: string;
  sourceRoleId: string;
  sourceRoleName: string;
  sourceRoleRank: number;
};

export function buildUserRoleAccess(
  userId: string,
  roleRows: UserRoleRow[],
  permissionRows: UserRolePermissionRow[],
): UserRoleAccessDto {
  const permissionMap = new Map<
    string,
    Omit<
      UserRolePermissionRow,
      'sourceRoleCode' | 'sourceRoleId' | 'sourceRoleName' | 'sourceRoleRank'
    > & {
      sourceRoles: Array<{
        code: string;
        name: string;
        rank: number;
        roleId: string;
      }>;
    }
  >();

  for (const item of permissionRows) {
    const current = permissionMap.get(item.id);
    const sourceRole = {
      roleId: item.sourceRoleId,
      name: item.sourceRoleName,
      code: item.sourceRoleCode,
      rank: item.sourceRoleRank,
    };

    if (current) {
      current.sourceRoles.push(sourceRole);
      continue;
    }

    permissionMap.set(item.id, {
      id: item.id,
      code: item.code,
      category: item.category,
      createAt: item.createAt,
      updateAt: item.updateAt,
      sourceRoles: [sourceRole],
    });
  }

  return {
    userId,
    maxRoleRank: Math.max(0, ...roleRows.map((item) => item.rank)),
    roles: roleRows,
    permissions: [...permissionMap.values()],
  };
}

export function buildMaxRoleRankMap(
  rows: Array<{
    roleRank: number;
    userId: string;
  }>,
): Map<string, number> {
  const rankMap = new Map<string, number>();

  for (const item of rows) {
    rankMap.set(
      item.userId,
      Math.max(rankMap.get(item.userId) ?? 0, item.roleRank),
    );
  }

  return rankMap;
}
