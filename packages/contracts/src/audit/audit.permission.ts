import type { PermissionDefinition } from '../authz';

export const AUDIT_PERMISSIONS = {
  AUDIT_LOG_READ: {
    code: 'audit-log:read',
    category: 'audit',
  },
} as const satisfies Record<string, PermissionDefinition>;
