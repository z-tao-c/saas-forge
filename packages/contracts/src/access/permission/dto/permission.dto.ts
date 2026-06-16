import type { PermissionDefinition } from '../../../authz/permission.type';

export type PermissionDto = PermissionDefinition & {
  id: string;
  createAt: string;
  updateAt: string;
};
