import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import type { MenuItem } from '@saas-forge/contracts/menu';
import type {
  PermissionDto,
  QueryPermissionsRequest,
  ReplaceRolePermissionsRequest,
} from '@saas-forge/contracts/access/permission';
import type { PaginatedResponseDto } from '@saas-forge/contracts';
import type {
  CreateRoleRequest,
  DeleteRoleRequest,
  QueryRolesRequest,
  ReorderRolesRequest,
  RoleListItemDto,
  RolePermissionDto,
  RoleTreeNodeDto,
  UpdateRoleRequest,
} from '@saas-forge/contracts/access/role';
import type {
  BatchUpdateUserStatusRequest,
  QueryUsersRequest,
  SuperAdminRemovalCheckDto,
  UpdateUserStatusRequest,
  UserListItemDto,
  UserStatusBatchUpdateResultDto,
  UserStatusUpdateResultDto,
  UserRoleAccessDto,
  ReplaceUserRolesRequest,
} from '@saas-forge/contracts/access/user';
import { requestClient } from '../../lib/request/client';
import type { RequestOptions } from '../../lib/request/types';

export function getUserAccessSnapshot(
  options?: RequestOptions,
): Promise<UserAccessSnapshotResponseDto> {
  return requestClient.get<UserAccessSnapshotResponseDto>(
    '/access/user-access-snapshot',
    options,
  );
}

export function getMenus(options?: RequestOptions): Promise<MenuItem[]> {
  return requestClient.get<MenuItem[]>('/access/menus', options);
}

export function getRoleTreeNode(): Promise<RoleTreeNodeDto[]> {
  return requestClient.get<RoleTreeNodeDto[]>('/access/role-tree');
}

export function getRolePermissions(roleId: string) {
  return requestClient.get<RolePermissionDto>(
    `/access/role-permissions/${roleId}`,
  );
}

export function getPermissions(
  params?: QueryPermissionsRequest,
): Promise<PaginatedResponseDto<PermissionDto, { categories: string[] }>> {
  return requestClient.get<
    PaginatedResponseDto<PermissionDto, { categories: string[] }>
  >('/access/permissions', params ? { params } : undefined);
}

export function getUsers(
  params?: QueryUsersRequest,
): Promise<PaginatedResponseDto<UserListItemDto>> {
  return requestClient.get<PaginatedResponseDto<UserListItemDto>>(
    '/access/users',
    params ? { params } : undefined,
  );
}

export function getRoleOptions(
  params?: QueryRolesRequest,
): Promise<PaginatedResponseDto<RoleListItemDto>> {
  return requestClient.get<PaginatedResponseDto<RoleListItemDto>>(
    '/access/roles',
    params ? { params } : undefined,
  );
}

export function getUserRoleAccess(userId: string): Promise<UserRoleAccessDto> {
  return requestClient.get<UserRoleAccessDto>(
    `/access/users/${userId}/role-access`,
  );
}

export function getSuperAdminRemovalCheck(
  userId: string,
): Promise<SuperAdminRemovalCheckDto> {
  return requestClient.get<SuperAdminRemovalCheckDto>(
    `/access/users/${userId}/super-admin-removal-check`,
  );
}

export function createRole(
  payload: CreateRoleRequest,
): Promise<RoleTreeNodeDto> {
  return requestClient.post<RoleTreeNodeDto>('/access/roles', {
    body: payload,
  });
}

export function updateRole(
  roleId: string,
  payload: UpdateRoleRequest,
): Promise<RoleTreeNodeDto> {
  return requestClient.post<RoleTreeNodeDto>(`/access/roles/${roleId}/update`, {
    body: payload,
  });
}

export function deleteRole(
  roleId: string,
  payload: DeleteRoleRequest,
): Promise<RoleTreeNodeDto> {
  return requestClient.post<RoleTreeNodeDto>(`/access/roles/${roleId}/delete`, {
    body: payload,
  });
}

export function reorderRoles(
  payload: ReorderRolesRequest,
): Promise<RoleTreeNodeDto[]> {
  return requestClient.post<RoleTreeNodeDto[]>('/access/roles/reorder', {
    body: payload,
  });
}

export function replaceRolePermissions(
  roleId: string,
  payload: ReplaceRolePermissionsRequest,
): Promise<RolePermissionDto> {
  return requestClient.post<RolePermissionDto>(
    `/access/roles/${roleId}/permissions/replace`,
    {
      body: payload,
    },
  );
}

export function replaceUserRoles(
  userId: string,
  payload: ReplaceUserRolesRequest,
): Promise<UserRoleAccessDto> {
  return requestClient.post<UserRoleAccessDto>(
    `/access/users/${userId}/roles/replace`,
    {
      body: payload,
    },
  );
}

export function updateUserStatus(
  userId: string,
  payload: UpdateUserStatusRequest,
): Promise<UserStatusUpdateResultDto> {
  return requestClient.post<UserStatusUpdateResultDto>(
    `/access/users/${userId}/status/update`,
    {
      body: payload,
    },
  );
}

export function batchUpdateUserStatus(
  payload: BatchUpdateUserStatusRequest,
): Promise<UserStatusBatchUpdateResultDto> {
  return requestClient.post<UserStatusBatchUpdateResultDto>(
    '/access/users/status/batch-update',
    {
      body: payload,
    },
  );
}
