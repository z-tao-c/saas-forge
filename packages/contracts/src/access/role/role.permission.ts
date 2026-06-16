import type { PermissionDefinition } from '../permission';

export const ROLE_PERMISSIONS = {
  ROLE_READ: {
    code: 'role:read',
    category: 'role',
  },
  ROLE_CREATE: {
    code: 'role:create',
    category: 'role',
  },
  ROLE_UPDATE: {
    code: 'role:update',
    category: 'role',
  },
  ROLE_DELETE: {
    code: 'role:delete',
    category: 'role',
  },
  ROLE_PERMISSION_READ: {
    code: 'role-permission:read',
    category: 'role',
  },
  ROLE_PERMISSION_ASSIGN: {
    code: 'role-permission:assign',
    category: 'role',
  },
} as const satisfies Record<string, PermissionDefinition>;
