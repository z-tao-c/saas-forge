'use client';

import { PermissionCodes } from '@saas-forge/contracts/authz';
import type { UserListItemDto } from '@saas-forge/contracts/access/user';
import { useI18n } from '@/i18n';
import {
  Ban,
  CheckCircle2,
  ChevronDown,
  Loader2,
  LockKeyhole,
  LockOpen,
  RefreshCw,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Permission } from '../../../_components/permission';
import type {
  UserStatusAction,
  UserStatusDialogState,
} from '../_types/user-management.types';
import { iconButtonClass, textButtonClass } from './user-management-classes';

export function UserBatchActions({
  selectedUsers,
  batchMenuOpen,
  batchSubmitting,
  usersLoading,
  onBatchMenuOpenChange,
  onStatusDialogChange,
  onRefresh,
}: {
  selectedUsers: UserListItemDto[];
  batchMenuOpen: boolean;
  batchSubmitting: boolean;
  usersLoading: boolean;
  onBatchMenuOpenChange: (open: boolean | ((current: boolean) => boolean)) => void;
  onStatusDialogChange: (state: UserStatusDialogState) => void;
  onRefresh: () => void;
}) {
  const { t } = useI18n();

  function openBatchDialog(action: UserStatusAction) {
    onBatchMenuOpenChange(false);
    onStatusDialogChange({
      scope: 'batch',
      action,
      users: selectedUsers,
    });
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Permission permissions={[PermissionCodes.USER_UPDATE_STATUS]}>
          <span className="relative">
            <button
              type="button"
              className={textButtonClass}
              disabled={!selectedUsers.length || batchSubmitting}
              onClick={() => onBatchMenuOpenChange((current) => !current)}
            >
              {batchSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {t('common.actions.batchActions')}
              {selectedUsers.length ? (
                <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-xs">
                  {selectedUsers.length}
                </span>
              ) : null}
              <ChevronDown className="h-4 w-4" />
            </button>
            {batchMenuOpen ? (
              <span className="absolute left-0 top-11 z-30 grid w-40 overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] py-1 shadow-[var(--shadow-card)]">
                <BatchActionItem
                  label={t('user.actions.batchLock')}
                  icon={<LockKeyhole className="h-4 w-4" />}
                  onClick={() => openBatchDialog('lock')}
                />
                <BatchActionItem
                  label={t('user.actions.batchUnlock')}
                  icon={<LockOpen className="h-4 w-4" />}
                  onClick={() => openBatchDialog('unlock')}
                />
                <BatchActionItem
                  label={t('user.actions.batchEnable')}
                  icon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => openBatchDialog('enable')}
                />
                <BatchActionItem
                  danger
                  label={t('user.actions.batchDisable')}
                  icon={<Ban className="h-4 w-4" />}
                  onClick={() => openBatchDialog('disable')}
                />
              </span>
            ) : null}
          </span>
        </Permission>
      </div>
      <button type="button" className={iconButtonClass} onClick={onRefresh}>
        <RefreshCw
          className={`h-4 w-4 ${usersLoading ? 'animate-spin' : ''}`}
        />
      </button>
    </div>
  );
}

function BatchActionItem({
  label,
  icon,
  danger,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  danger?: boolean | undefined;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`flex items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-[var(--bg-surface-hover)] ${
        danger ? 'text-rose-500' : ''
      }`}
      onClick={onClick}
    >
      {icon}
      {label}
    </button>
  );
}
