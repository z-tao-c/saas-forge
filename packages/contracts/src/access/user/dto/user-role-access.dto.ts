import type { PermissionDto } from '../../permission';

export type PermissionSourceRoleDto = {
  roleId: string;
  name: string;
  code: string;
  rank: number;
};

export type UserPermissionDto = PermissionDto & {
  sourceRoles: PermissionSourceRoleDto[];
};

export type UserRoleDto = {
  userRoleId: string;
  roleId: string;
  name: string;
  code: string;
  rank: number;
  description?: string | null | undefined;
  type: string;
  isSystem: boolean;
  createdAt: string;
};

export type UserRoleAccessDto = {
  userId: string;
  maxRoleRank: number;
  roles: UserRoleDto[];
  permissions: UserPermissionDto[];
};
