import type { PermissionDefinition } from '../../authz/permission.type';

export const PERMISSION_PERMISSIONS = {
  PERMISSION_READ: {
    code: 'permission:read',
    category: 'permission',
  },
} as const satisfies Record<string, PermissionDefinition>;
