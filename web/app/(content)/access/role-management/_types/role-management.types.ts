import type { z } from 'zod';
import type { createRoleSchema } from '@saas-forge/contracts/access/role';
import type {
  getPermissions,
  getRolePermissions,
  getRoleTreeNode,
} from '../../../../../services/access/api';

export type RoleTree = Awaited<ReturnType<typeof getRoleTreeNode>>;
export type RoleNode = RoleTree[number];
export type RolePermissionResponse = Awaited<
  ReturnType<typeof getRolePermissions>
>;
export type PermissionListResponse = Awaited<ReturnType<typeof getPermissions>>;
export type PermissionRow = RolePermissionResponse['permissions'][number];
export type RoleFormMode = 'root' | 'child' | 'edit';
export type RoleFormValue = z.infer<typeof createRoleSchema>;

export type RoleDialogState =
  | {
      mode: RoleFormMode;
      target?: RoleNode | undefined;
      parent?: RoleNode | undefined;
    }
  | undefined;

export type DeleteRoleState =
  | {
      role: RoleNode;
      permissionCount?: number | undefined;
      deleteBoundPermissions?: boolean | undefined;
    }
  | undefined;

export type DeletePermissionState =
  | {
      mode: 'single';
      permission: PermissionRow;
    }
  | {
      mode: 'batch';
      permissions: PermissionRow[];
    }
  | undefined;

export type RoleDragState = {
  roleId: string;
  parentId: string | null;
  overRoleId?: string | undefined;
  invalidOverRoleId?: string | undefined;
} | null;

export const MAX_ROLE_TREE_DEPTH = 6;
export const PERMISSION_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
