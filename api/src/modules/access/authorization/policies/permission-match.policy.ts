import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';

export const hasPermission = (
  snapshot: UserAccessSnapshotResponseDto,
  permission?: string,
): boolean => {
  if (snapshot.isSuperAdmin) {
    return true;
  }

  if (!permission) {
    return true;
  }

  return hasPermissionCode(snapshot.permissions, permission);
};

export const hasAnyPermission = (
  snapshot: UserAccessSnapshotResponseDto,
  permissions: string[],
): boolean => {
  if (snapshot?.isSuperAdmin) {
    return true;
  }

  if (!permissions.length) {
    return false;
  }

  return permissions.some((permission) => hasPermission(snapshot, permission));
};

export const hasAllPermission = (
  snapshot: UserAccessSnapshotResponseDto,
  permissions: string[],
): boolean => {
  if (snapshot?.isSuperAdmin) {
    return true;
  }

  if (!permissions.length) {
    return false;
  }

  return permissions.every((permission) => hasPermission(snapshot, permission));
};

function hasPermissionCode(
  permissions: string[] | Set<string> | undefined,
  permission: string,
): boolean {
  if (permissions instanceof Set) {
    return permissions.has(permission);
  }

  return permissions?.includes(permission) ?? false;
}
