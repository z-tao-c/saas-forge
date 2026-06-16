'use client';

import { PermissionCodes } from '@saas-forge/contracts/authz';
import type { UserListItemDto } from '@saas-forge/contracts/access/user';
import {
  Ban,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  LockOpen,
  Pencil,
  UserCog,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Permission } from '../../../_components/permission';
import type {
  UserStatusAction,
  UserStatusDialogState,
} from '../_types/user-management.types';

function getUserStatusActions(user: UserListItemDto): Array<{
  action: UserStatusAction;
  label: string;
  intent?: 'default' | 'danger';
  icon: ReactNode;
}> {
  if (user.status === 'disabled') {
    return [
      {
        action: 'enable',
        label: 'Enable user',
        icon: <CheckCircle2 className="h-4 w-4" />,
      },
    ];
  }

  if (user.status === 'locked') {
    return [
      {
        action: 'unlock',
        label: 'Unlock user',
        icon: <LockOpen className="h-4 w-4" />,
      },
      {
        action: 'disable',
        label: 'Disable user',
        intent: 'danger',
        icon: <Ban className="h-4 w-4" />,
      },
    ];
  }

  return [
    {
      action: 'lock',
      label: 'Lock user',
      icon: <LockKeyhole className="h-4 w-4" />,
    },
    {
      action: 'disable',
      label: 'Disable user',
      intent: 'danger',
      icon: <Ban className="h-4 w-4" />,
    },
  ];
}

export function UserRowActions({
  user,
  statusPending,
  onAssign,
  onStatusDialogChange,
}: {
  user: UserListItemDto;
  statusPending: boolean;
  onAssign: (user: UserListItemDto) => void;
  onStatusDialogChange: (state: UserStatusDialogState) => void;
}) {
  const actions = getUserStatusActions(user);

  return (
    <span className="flex items-center gap-2">
      <Permission permissions={[PermissionCodes.USER_UPDATE]}>
        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg opacity-50 theme-text-muted"
          title="Edit user is not available yet"
          disabled
          onClick={(event) => event.stopPropagation()}
        >
          <Pencil className="h-4 w-4" />
        </button>
      </Permission>
      <Permission
        permissions={[
          PermissionCodes.USER_ROLE_ASSIGN,
        ]}
      >
        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg theme-text-muted transition hover:bg-[var(--bg-elevated)]"
          title="Assign roles"
          onClick={(event) => {
            event.stopPropagation();
            onAssign(user);
          }}
        >
          <UserCog className="h-4 w-4" />
        </button>
      </Permission>
      <Permission permissions={[PermissionCodes.USER_UPDATE_STATUS]}>
        {actions.map((action) => (
          <button
            key={action.action}
            type="button"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-50 ${
              action.intent === 'danger' ? 'text-rose-500' : 'theme-text-muted'
            }`}
            disabled={statusPending}
            title={action.label}
            onClick={(event) => {
              event.stopPropagation();
              onStatusDialogChange({
                scope: 'single',
                action: action.action,
                user,
              });
            }}
          >
            {statusPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              action.icon
            )}
          </button>
        ))}
      </Permission>
    </span>
  );
}
