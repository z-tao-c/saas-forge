import type {
  UserListItemDto,
} from '@saas-forge/contracts/access/user';
import type {
  UserStatusAction,
  UserStatusFilter,
} from '../_types/user-management.types';

export const STATUS_OPTIONS: Array<{ value: UserStatusFilter; labelKey: string }> = [
  { value: '', labelKey: 'common.status.all' },
  { value: 'active', labelKey: 'common.status.active' },
  { value: 'locked', labelKey: 'common.status.locked' },
  { value: 'disabled', labelKey: 'common.status.disabled' },
];

export function getUserStatusActionSuccessKey(action: UserStatusAction) {
  switch (action) {
    case 'enable':
      return 'user.notice.statusEnabled';
    case 'disable':
      return 'user.notice.statusDisabled';
    case 'lock':
      return 'user.notice.statusLocked';
    case 'unlock':
      return 'user.notice.statusUnlocked';
  }
}

export function isUnavailableStatusAction(action: UserStatusAction) {
  return action === 'disable' || action === 'lock';
}

export function canLockUser(user: UserListItemDto) {
  return user.status !== 'disabled';
}
