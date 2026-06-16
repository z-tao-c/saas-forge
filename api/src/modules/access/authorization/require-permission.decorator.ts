import { SetMetadata } from '@nestjs/common';
import { PermissionCode } from '@saas-forge/contracts/authz';

export type PermissionMode = 'any' | 'all';

interface RequirePermissionOptions {
  mode?: PermissionMode;
  permissions: PermissionCode[];
}

export const REQUIRE_PERMISSION_KEY = 'require_permission';

export function RequirePermission(options: RequirePermissionOptions) {
  const { mode = 'any', permissions } = options;

  if (!permissions || permissions.length === 0) {
    throw new Error('@RequirePermission permissions cannot be empty');
  }

  return SetMetadata(REQUIRE_PERMISSION_KEY, {
    mode,
    permissions,
  });
}
