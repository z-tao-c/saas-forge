export type { PermissionDto } from './dto/permission.dto';
export type { PermissionDefinition } from '../../authz/permission.type';
export type {
  PermissionSortField,
  QueryPermissionsRequest,
  ReplaceRolePermissionsRequest,
} from './schema/permission.schema';
export {
  permissionSortFieldSchema,
  queryPermissionsSchema,
  replaceRolePermissionsSchema,
} from './schema/permission.schema';
