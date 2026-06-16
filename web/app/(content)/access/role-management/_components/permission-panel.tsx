'use client';

import { PermissionCodes } from '@saas-forge/contracts/authz';
import { PaginatedTable } from '@/components/ui/paginated-table';
import { useI18n } from '@/i18n';
import {
  CircleAlert,
  CircleSlash,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Permission } from '../../../_components/permission';
import { PermissionSummary } from '../../_components/permission-display';
import {
  getPermissionCategoryName,
  getPermissionDescription,
} from '../../_utils/permission-i18n';
import {
  PERMISSION_PAGE_SIZE_OPTIONS,
  type PermissionRow,
  type RoleNode,
} from '../_types/role-management.types';
import { PanelState } from './role-management-shared';

export function PermissionPanel({
  selectedRole,
  permissions,
  selectedPermissionIds,
  loading,
  error,
  submitting,
  onSelectionChange,
  onAddPermission,
  onBatchDelete,
  onDeletePermission,
  onRetry,
}: {
  selectedRole?: RoleNode | undefined;
  permissions: PermissionRow[];
  selectedPermissionIds: Set<string>;
  loading: boolean;
  error?: string | undefined;
  submitting: boolean;
  onSelectionChange: (ids: Set<string>) => void;
  onAddPermission: () => void;
  onBatchDelete: () => void;
  onDeletePermission: (permission: PermissionRow) => void;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(
    PERMISSION_PAGE_SIZE_OPTIONS[0] ?? 10,
  );
  const operationDisabled = !selectedRole || submitting;
  const pagePermissions = useMemo(() => {
    const start = (page - 1) * pageSize;
    return permissions.slice(start, start + pageSize);
  }, [page, pageSize, permissions]);
  const allPageSelected =
    pagePermissions.length > 0 &&
    pagePermissions.every((item) => selectedPermissionIds.has(item.id));

  useEffect(() => {
    setPage(1);
  }, [pageSize, selectedRole?.id]);

  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(permissions.length / pageSize));
    if (page > totalPages) setPage(totalPages);
  }, [page, pageSize, permissions.length]);

  function toggleAll() {
    const next = new Set(selectedPermissionIds);
    if (allPageSelected) {
      pagePermissions.forEach((item) => next.delete(item.id));
      onSelectionChange(next);
      return;
    }
    pagePermissions.forEach((item) => next.add(item.id));
    onSelectionChange(next);
  }

  function toggleOne(permissionId: string) {
    const next = new Set(selectedPermissionIds);
    if (next.has(permissionId)) next.delete(permissionId);
    else next.add(permissionId);
    onSelectionChange(next);
  }

  return (
    <section className="theme-card grid min-h-0 grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg">
      <Permission
        mode="any"
        permissions={[
          PermissionCodes.ROLE_PERMISSION_READ,
          PermissionCodes.ROLE_PERMISSION_ASSIGN,
        ]}
      >
        <div className="border-b border-[var(--border-soft)] bg-[var(--bg-app-muted)] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  {t('permission.title')}
                </h2>
                {selectedRole ? (
                  <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] ring-1 ring-[var(--border-soft)]">
                    {selectedRole.code}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm leading-5 text-[var(--text-secondary)]">
                {selectedRole
                  ? t('permission.roleBindings', {
                      name: selectedRole.name,
                    })
                  : t('permission.selectRoleHint')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="theme-button-secondary inline-flex h-10 items-center justify-center rounded-md px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!selectedRole || loading}
                type="button"
                onClick={onRetry}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {t('common.actions.refresh')}
              </button>
              <Permission
                mode="any"
                permissions={[PermissionCodes.ROLE_PERMISSION_ASSIGN]}
              >
                <button
                  className="theme-button-primary inline-flex h-10 items-center justify-center rounded-md px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={operationDisabled}
                  type="button"
                  onClick={onAddPermission}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {t('permission.entity')}
                </button>
              </Permission>
              <Permission
                mode="any"
                permissions={[PermissionCodes.ROLE_PERMISSION_ASSIGN]}
              >
                <button
                  className="inline-flex h-10 items-center justify-center rounded-md border border-rose-200 bg-[var(--bg-surface)] px-3 text-sm font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={
                    operationDisabled || selectedPermissionIds.size === 0
                  }
                  type="button"
                  onClick={onBatchDelete}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t('permission.actions.batchDelete')}
                </button>
              </Permission>
            </div>
          </div>
        </div>

        <div className="min-h-0 overflow-auto bg-[var(--bg-surface)]">
          {!selectedRole ? (
            <PanelState
              icon={<KeyRound className="h-5 w-5" />}
              text={t('permission.noRoleSelected')}
            />
          ) : null}
          {selectedRole && loading ? (
            <PanelState
              icon={<Loader2 className="h-5 w-5 animate-spin" />}
              text={t('permission.loading')}
            />
          ) : null}
          {selectedRole && error ? (
            <PanelState
              actionIcon={<RefreshCw className="h-4 w-4" />}
              actionLabel={t('common.actions.retry')}
              icon={<CircleAlert className="h-5 w-5" />}
              text={error}
              onAction={onRetry}
            />
          ) : null}
          {selectedRole && !loading && !error && permissions.length === 0 ? (
            <PanelState
              icon={<CircleSlash className="h-5 w-5" />}
              text={t('permission.emptyForRole')}
            />
          ) : null}
          {selectedRole && !loading && !error && permissions.length > 0 ? (
            <PaginatedTable
              className="h-full rounded-none border-0"
              columns={[
                {
                  key: 'select',
                  header: (
                    <input
                      checked={allPageSelected}
                      className="h-4 w-4 rounded border-[var(--border-soft)] accent-[var(--text-primary)]"
                      type="checkbox"
                      onChange={toggleAll}
                    />
                  ),
                  headerClassName: 'w-12',
                  render: (permission) => (
                    <input
                      checked={selectedPermissionIds.has(permission.id)}
                      className="h-4 w-4 rounded border-[var(--border-soft)] accent-[var(--text-primary)]"
                      type="checkbox"
                      onChange={() => toggleOne(permission.id)}
                    />
                  ),
                },
                {
                  key: 'name',
                  header: t('permission.displayName'),
                  className: 'font-semibold text-[var(--text-primary)]',
                  render: (permission) => (
                    <PermissionSummary
                      permission={permission}
                      secondary="none"
                    />
                  ),
                },
                {
                  key: 'code',
                  header: t('permission.code'),
                  className: 'text-[var(--text-secondary)]',
                  render: (permission) => permission.code,
                },
                {
                  key: 'category',
                  header: t('permission.category'),
                  className: 'text-[var(--text-secondary)]',
                  render: (permission) =>
                    getPermissionCategoryName(t, permission.category),
                },
                {
                  key: 'description',
                  header: t('permission.description'),
                  className: 'max-w-[320px] text-[var(--text-secondary)]',
                  render: (permission) => (
                    <span className="line-clamp-2">
                      {getPermissionDescription(t, permission) || (
                        <span className="text-[var(--text-muted)]">
                          {t('common.value.noDescription')}
                        </span>
                      )}
                    </span>
                  ),
                },
                {
                  key: 'action',
                  header: (
                    <Permission
                      mode="any"
                      permissions={[
                        PermissionCodes.ROLE_PERMISSION_ASSIGN,
                      ]}
                    >
                      <span>{t('permission.action')}</span>
                    </Permission>
                  ),
                  headerClassName: 'text-right',
                  className: 'text-right',
                  render: (permission) => (
                    <Permission
                      mode="any"
                      permissions={[
                        PermissionCodes.ROLE_PERMISSION_ASSIGN,
                      ]}
                    >
                      <button
                        className="inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={operationDisabled || !permission.id}
                        type="button"
                        onClick={() => onDeletePermission(permission)}
                      >
                        <Trash2 className="h-4 w-4" />
                        {t('common.actions.delete')}
                      </button>
                    </Permission>
                  ),
                },
              ]}
              page={page}
              pageSize={pageSize}
              pageSizeOptions={[...PERMISSION_PAGE_SIZE_OPTIONS]}
              rowKey={(permission) => permission.id}
              rows={pagePermissions}
              total={permissions.length}
              onPageChange={setPage}
              onPageSizeChange={(nextPageSize) => {
                setPageSize(nextPageSize);
                setPage(1);
              }}
            />
          ) : null}
        </div>
      </Permission>
    </section>
  );
}
