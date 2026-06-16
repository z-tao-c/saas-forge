'use client';

import type { UserListItemDto } from '@saas-forge/contracts/access/user';
import { PaginatedTable, type PaginatedTableColumn } from '@/components/ui/paginated-table';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/utils/date-time';
import { useMemo } from 'react';
import {
  PAGE_SIZE_OPTIONS,
  type UserStatusDialogState,
} from '../_types/user-management.types';
import { maskPhone, shortId } from '../_utils/user-format';
import { UserAvatar } from './user-avatar';
import { UserRoleBadge } from './user-role-badge';
import { UserRowActions } from './user-row-actions';
import { UserStatusBadge } from './user-status-badge';

export function UserTable({
  users,
  total,
  error,
  loading,
  page,
  pageSize,
  selectedUser,
  selectedUserIds,
  allPageSelected,
  somePageSelected,
  batchSubmitting,
  statusSubmittingUserId,
  onPageChange,
  onPageSizeChange,
  onRowClick,
  onToggleUserSelected,
  onTogglePageSelected,
  onAssign,
  onStatusDialogChange,
}: {
  users: UserListItemDto[];
  total: number;
  error?: string | undefined;
  loading: boolean;
  page: number;
  pageSize: number;
  selectedUser?: UserListItemDto | undefined;
  selectedUserIds: Set<string>;
  allPageSelected: boolean;
  somePageSelected: boolean;
  batchSubmitting: boolean;
  statusSubmittingUserId?: string | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onRowClick: (userId: string) => void;
  onToggleUserSelected: (userId: string) => void;
  onTogglePageSelected: () => void;
  onAssign: (user: UserListItemDto) => void;
  onStatusDialogChange: (state: UserStatusDialogState) => void;
}) {
  const { t } = useI18n();
  const columns = useMemo<PaginatedTableColumn<UserListItemDto>[]>(
    () => [
      {
        key: 'select',
        header: (
          <input
            type="checkbox"
            checked={allPageSelected}
            ref={(input) => {
              if (input) {
                input.indeterminate = somePageSelected && !allPageSelected;
              }
            }}
            onChange={onTogglePageSelected}
            className="h-4 w-4 rounded border-[var(--border-strong)]"
            aria-label={t('user.table.selectPage')}
          />
        ),
        headerClassName: 'w-12 px-3',
        className: 'w-12 px-3',
        render: (user) => (
          <input
            type="checkbox"
            checked={selectedUserIds.has(user.id)}
            onClick={(event) => event.stopPropagation()}
            onChange={() => onToggleUserSelected(user.id)}
            className="h-4 w-4 rounded border-[var(--border-strong)]"
            aria-label={t('user.table.selectUser', { name: user.name })}
          />
        ),
      },
      {
        key: 'user',
        header: t('user.info'),
        headerClassName: 'min-w-[210px]',
        className: 'min-w-[210px]',
        render: (user) => (
          <span className="flex min-w-0 items-center gap-3">
            <UserAvatar user={user} />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{user.name}</span>
              <span className="block truncate text-xs theme-text-muted">
                ID: {shortId(user.id)}
              </span>
            </span>
          </span>
        ),
      },
      {
        key: 'contact',
        header: t('user.contact'),
        headerClassName: 'min-w-[220px]',
        className: 'min-w-[220px]',
        render: (user) => (
          <span className="block min-w-0">
            <span className="block truncate">{user.email}</span>
            <span className="block truncate theme-text-muted">
              {maskPhone(user.phoneNumber)}
            </span>
          </span>
        ),
      },
      {
        key: 'role',
        header: t('role.entity'),
        headerClassName: 'min-w-[180px]',
        className: 'min-w-[180px]',
        render: (user) => (
          <span className="flex min-w-0 flex-wrap gap-1.5">
            {user.roles.length ? (
              user.roles
                .slice(0, 2)
                .map((role) => (
                  <UserRoleBadge key={role.id} name={role.name} />
                ))
            ) : (
              <span className="theme-text-muted">
                {t('role.unassigned')}
              </span>
            )}
            {user.roles.length > 2 ? (
              <span
                className="rounded-md bg-[var(--bg-elevated)] px-2 py-1 text-xs theme-text-muted"
                title={user.roles
                  .slice(2)
                  .map((role) => role.name)
                  .join(', ')}
              >
                +{user.roles.length - 2}
              </span>
            ) : null}
          </span>
        ),
      },
      {
        key: 'status',
        header: t('user.status'),
        headerClassName: 'min-w-[140px]',
        className: 'min-w-[140px]',
        render: (user) => (
          <UserStatusBadge
            status={user.status}
            lockedUntil={user.lockedUntil}
          />
        ),
      },
      {
        key: 'createdAt',
        header: t('user.createdAt'),
        headerClassName: 'min-w-[170px]',
        className: 'min-w-[170px] theme-text-muted',
        render: (user) => formatDateTime(user.createdAt),
      },
      {
        key: 'actions',
        header: t('common.actions.title'),
        headerClassName: 'min-w-[190px]',
        className: 'min-w-[190px]',
        render: (user) => (
          <UserRowActions
            user={user}
            statusPending={
              statusSubmittingUserId === user.id ||
              (batchSubmitting && selectedUserIds.has(user.id))
            }
            onAssign={onAssign}
            onStatusDialogChange={onStatusDialogChange}
          />
        ),
      },
    ],
    [
      allPageSelected,
      batchSubmitting,
      onAssign,
      onStatusDialogChange,
      onTogglePageSelected,
      onToggleUserSelected,
      selectedUserIds,
      somePageSelected,
      statusSubmittingUserId,
      t,
    ],
  );

  return (
    <PaginatedTable
      className="theme-card rounded-lg"
      columns={columns}
      empty={
        error ? (
          <span className="text-rose-500">{error}</span>
        ) : (
          t('user.empty')
        )
      }
      loading={loading}
      page={page}
      pageSize={pageSize}
      pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
      rowKey={(user) => user.id}
      rows={error ? [] : users}
      total={total}
      rowClassName={(user) =>
        user.id === selectedUser?.id
          ? 'bg-[var(--bg-surface-hover)]'
          : undefined
      }
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      onRowClick={(user) => onRowClick(user.id)}
    />
  );
}
