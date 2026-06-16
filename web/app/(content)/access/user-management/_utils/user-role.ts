import type {
  UserListItemDto,
  UserPermissionDto,
  UserRoleDto,
} from '@saas-forge/contracts/access/user';
import type { PermissionCategoryGroup } from '../_types/user-management.types';

export function groupPermissionsByCategory(
  permissions: UserPermissionDto[],
): PermissionCategoryGroup[] {
  const groupMap = new Map<string, UserPermissionDto[]>();

  for (const permission of permissions) {
    const current = groupMap.get(permission.category) ?? [];
    current.push(permission);
    groupMap.set(permission.category, current);
  }

  return Array.from(groupMap.entries()).map(([category, items]) => ({
    category,
    permissions: items,
  }));
}

export function toUserRoleDto(role: UserListItemDto['roles'][number]): UserRoleDto {
  return {
    userRoleId: `${role.id}:current`,
    roleId: role.id,
    name: role.name,
    code: role.code,
    rank: role.rank,
    description: null,
    type: role.type,
    isSystem: role.isSystem,
    createdAt: '',
  };
}

export function getUserMutationBlockReason(
  targetMaxRoleRank: number,
  callerMaxRoleRank?: number | undefined,
) {
  if (callerMaxRoleRank === undefined) {
    return 'accessSnapshotUnavailable';
  }

  if (targetMaxRoleRank > callerMaxRoleRank) {
    return 'cannotModifyHigherRankUser';
  }

  return undefined;
}

export function areSetsEqual(left: Set<string>, right: Set<string>) {
  if (left.size !== right.size) {
    return false;
  }

  for (const item of left) {
    if (!right.has(item)) {
      return false;
    }
  }

  return true;
}
