import { PERMISSION_PERMISSIONS } from '../access/permission/permission.permission';
import { ROLE_PERMISSIONS } from '../access/role/role.permission';
import { USER_PERMISSIONS } from '../access/user/user.permission';
import { AUDIT_PERMISSIONS } from '../audit/audit.permission';
import { PermissionDefinition } from './permission.type';

export const PERMISSION_DEFINITIONS = {
  ...USER_PERMISSIONS,
  ...ROLE_PERMISSIONS,
  ...PERMISSION_PERMISSIONS,
  ...AUDIT_PERMISSIONS,
} as const satisfies Record<string, PermissionDefinition>;

export type PermissionKey = keyof typeof PERMISSION_DEFINITIONS;

export type PermissionCode =
  (typeof PERMISSION_DEFINITIONS)[PermissionKey]['code'];

export const PermissionCodes = Object.fromEntries(
  Object.entries(PERMISSION_DEFINITIONS).map(([key, definition]) => [
    key,
    definition.code,
  ]),
) as {
  readonly [Key in PermissionKey]: (typeof PERMISSION_DEFINITIONS)[Key]['code'];
};
