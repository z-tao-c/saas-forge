import type { RoleListItemDto } from '@saas-forge/contracts/access/role';
import type {
  UserListItemDto,
  UserPermissionDto,
} from '@saas-forge/contracts/access/user';
import type { getUsers } from '../../../../../services/access/api';

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export type UserStatusFilter =
  | ''
  | NonNullable<Parameters<typeof getUsers>[0]>['status'];

export type RoleOptionDto = RoleListItemDto;

export type PermissionCategoryGroup = {
  category: string;
  permissions: UserPermissionDto[];
};

export type RoleChangeSummary = {
  addNames: string[];
  removeNames: string[];
  highRankRemoveNames: string[];
};

export type ConfirmationState = {
  title: string;
  description: string;
  confirmLabel: string;
  intent?: 'default' | 'danger';
  changes: RoleChangeSummary;
  onConfirm: () => void;
};

export type UserStatusAction = 'enable' | 'disable' | 'lock' | 'unlock';

export type UserStatusDialogState =
  | {
      scope: 'single';
      action: UserStatusAction;
      user: UserListItemDto;
    }
  | {
      scope: 'batch';
      action: UserStatusAction;
      users: UserListItemDto[];
    };
