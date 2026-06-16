import type { PermissionDefinition } from '../permission';

export const USER_PERMISSIONS = {
  USER_CREATE: {
    code: 'user:create',
    category: 'user',
  },
  USER_READ: {
    code: 'user:read',
    category: 'user',
  },
  USER_UPDATE: {
    code: 'user:update',
    category: 'user',
  },
  USER_UPDATE_STATUS: {
    code: 'user:update_status',
    category: 'user',
  },
  USER_DELETE: {
    code: 'user:delete',
    category: 'user',
  },
  USER_ROLE_READ: {
    code: 'user-role:read',
    category: 'user',
  },
  USER_ROLE_ASSIGN: {
    code: 'user-role:assign',
    category: 'user',
  },
} as const satisfies Record<string, PermissionDefinition>;
