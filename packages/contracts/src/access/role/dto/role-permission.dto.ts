import type { PermissionDto } from '../../permission';

export type RolePermissionDto = {
  roleId: string;
  permissions: PermissionDto[];
};
