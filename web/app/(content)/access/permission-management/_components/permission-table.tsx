'use client';

import type { PermissionDto } from '@saas-forge/contracts/access/permission';
import {
  PaginatedTable,
  type PaginatedTableColumn,
} from '@/components/ui/paginated-table';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/utils/date-time';
import { useMemo } from 'react';
import {
  PermissionCodeBadge,
  PermissionSummary,
} from '../../_components/permission-display';
import {
  getPermissionCategoryName,
  getPermissionDescription,
} from '../../_utils/permission-i18n';
import { PERMISSION_PAGE_SIZE_OPTIONS } from '../_types/permission-management.types';

export function PermissionTable({
  permissions,
  total,
  error,
  loading,
  page,
  pageSize,
  selectedPermission,
  onPageChange,
  onPageSizeChange,
  onRowClick,
}: {
  permissions: PermissionDto[];
  total: number;
  error?: string | undefined;
  loading: boolean;
  page: number;
  pageSize: number;
  selectedPermission?: PermissionDto | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onRowClick: (permission: PermissionDto) => void;
}) {
  const { t } = useI18n();
  const columns = useMemo<PaginatedTableColumn<PermissionDto>[]>(
    () => [
      {
        key: 'name',
        header: t('permission.displayName'),
        headerClassName: 'w-[22%]',
        className: 'w-[22%]',
        render: (permission) => (
          <PermissionSummary
            permission={permission}
            secondary="id"
            secondaryClassName="text-xs theme-text-muted"
          />
        ),
      },
      {
        key: 'code',
        header: t('permission.code'),
        headerClassName: 'w-[24%]',
        className: 'w-[24%]',
        render: (permission) => <PermissionCodeBadge value={permission.code} />,
      },
      {
        key: 'category',
        header: t('permission.category'),
        headerClassName: 'w-[13%]',
        className: 'w-[13%]',
        render: (permission) => (
          <span className="block min-w-0 truncate">
            {getPermissionCategoryName(t, permission.category)}
          </span>
        ),
      },
      {
        key: 'description',
        header: t('permission.description'),
        headerClassName: 'w-[25%]',
        className: 'w-[25%] theme-text-muted',
        render: (permission) => (
          <span className="block min-w-0 truncate">
            {getPermissionDescription(t, permission) ||
              t('common.value.noDescription')}
          </span>
        ),
      },
      {
        key: 'updatedAt',
        header: t('permission.updatedAt'),
        headerClassName: 'w-[16%]',
        className: 'w-[16%] theme-text-muted',
        render: (permission) => formatDateTime(permission.updateAt),
      },
    ],
    [t],
  );

  return (
    <PaginatedTable
      className="theme-card rounded-lg"
      columns={columns}
      empty={
        error ? (
          <span className="text-rose-500">{error}</span>
        ) : (
          t('permission.empty')
        )
      }
      loading={loading}
      loadingText={t('permission.loading')}
      page={page}
      pageSize={pageSize}
      pageSizeOptions={[...PERMISSION_PAGE_SIZE_OPTIONS]}
      rowKey={(permission) => permission.id}
      rows={error ? [] : permissions}
      tableClassName="table-fixed"
      total={total}
      rowClassName={(permission) =>
        permission.id === selectedPermission?.id
          ? 'bg-[var(--bg-surface-hover)]'
          : undefined
      }
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      onRowClick={onRowClick}
    />
  );
}
