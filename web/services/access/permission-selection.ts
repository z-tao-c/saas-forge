import type { PermissionDto } from '@saas-forge/contracts/access/permission';

export type SelectedPermissionMap = Map<string, PermissionDto>;

export function createSelectedPermissionMap(
  permissions: PermissionDto[],
): SelectedPermissionMap {
  return new Map(permissions.map((permission) => [permission.id, permission]));
}

export function togglePermissionSelection(
  current: SelectedPermissionMap,
  permission: PermissionDto,
): SelectedPermissionMap {
  const next = new Map(current);
  if (next.has(permission.id)) {
    next.delete(permission.id);
    return next;
  }

  next.set(permission.id, permission);
  return next;
}

export function togglePermissionPageSelection(
  current: SelectedPermissionMap,
  permissions: PermissionDto[],
): SelectedPermissionMap {
  const next = new Map(current);
  const allSelected = permissions.every((permission) =>
    next.has(permission.id),
  );

  for (const permission of permissions) {
    if (allSelected) {
      next.delete(permission.id);
    } else {
      next.set(permission.id, permission);
    }
  }

  return next;
}

export function removePermissionSelections(
  current: SelectedPermissionMap,
  permissionIds: string[],
): SelectedPermissionMap {
  const next = new Map(current);
  for (const permissionId of permissionIds) {
    next.delete(permissionId);
  }
  return next;
}

export function selectedPermissionIds(
  current: SelectedPermissionMap,
): string[] {
  return [...current.keys()];
}

export function selectedPermissions(
  current: SelectedPermissionMap,
): PermissionDto[] {
  return [...current.values()].sort(
    (left, right) =>
      left.category.localeCompare(right.category) ||
      left.code.localeCompare(right.code),
  );
}

export function havePermissionSelectionsChanged(
  initialPermissionIds: string[],
  current: SelectedPermissionMap,
): boolean {
  if (initialPermissionIds.length !== current.size) {
    return true;
  }

  return initialPermissionIds.some(
    (permissionId) => !current.has(permissionId),
  );
}
