'use client';

import { Select } from '@/components/ui';
import { FormControl } from '@/components/ui/form';
import { PaginatedTable } from '@/components/ui/paginated-table';
import { useI18n } from '@/i18n';
import { CircleSlash, Loader2, Plus, X } from 'lucide-react';
import {
  PERMISSION_PAGE_SIZE_OPTIONS,
  type PermissionRow,
  type RoleNode,
} from '../_types/role-management.types';
import { usePermissionAssignmentDialog } from '../_hooks/use-permission-assignment-dialog';
import { PermissionSummary } from '../../_components/permission-display';
import { getPermissionCategoryName } from '../../_utils/permission-i18n';
import { DialogFrame, PanelState } from './role-management-shared';

export function PermissionAssignmentDialog({
  role,
  initialPermissions,
  pending,
  onClose,
  onSubmit,
}: {
  role?: RoleNode | undefined;
  initialPermissions: PermissionRow[];
  pending: boolean;
  onClose: () => void;
  onSubmit: (permissionIds: string[]) => void;
}) {
  const { t } = useI18n();
  const dialog = usePermissionAssignmentDialog({
    role,
    initialPermissions,
    onSubmit,
  });

  return (
    <DialogFrame
      wide
      title={
        role
          ? t('permission.assignment.titleWithRole', { name: role.name })
          : t('permission.assignment.title')
      }
      onClose={onClose}
    >
      <div className="grid gap-4">
        {dialog.error ? (
          <p className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {dialog.error}
          </p>
        ) : null}

        <div className="grid h-[min(70vh,620px)] min-h-0 grid-cols-[minmax(0,1fr)_320px] gap-4 overflow-hidden max-[860px]:h-auto max-[860px]:grid-cols-1 max-[860px]:overflow-visible">
          <section className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg border border-[var(--border-soft)]">
            <div className="grid gap-3 border-b border-[var(--border-soft)] bg-[var(--bg-app-muted)] p-3">
              <div className="grid grid-cols-[minmax(0,1fr)_180px] gap-2 max-[720px]:grid-cols-1">
                <FormControl
                  placeholder={t('permission.assignment.searchPlaceholder')}
                  value={dialog.keyword}
                  onChange={(event) => dialog.updateKeyword(event.target.value)}
                />
                <Select
                  className="rounded-md"
                  value={dialog.category}
                  onValueChange={dialog.updateCategory}
                >
                  <option value="">
                    {t('permission.assignment.allCategories')}
                  </option>
                  {(dialog.response?.categories ?? []).map((item) => (
                    <option key={item} value={item}>
                      {getPermissionCategoryName(t, item)}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>
                  {t('permission.assignment.permissionCount', {
                    total: dialog.response?.total ?? 0,
                  })}
                </span>
                <button
                  className="font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={dialog.pagePermissions.length === 0}
                  type="button"
                  onClick={dialog.togglePageSelection}
                >
                  {dialog.allPageSelected
                    ? t('permission.assignment.unselectPage')
                    : t('permission.assignment.selectPage')}
                </button>
              </div>
            </div>

            <PaginatedTable
              className="rounded-none border-0"
              columns={[
                {
                  key: 'select',
                  header: (
                    <input
                      checked={dialog.allPageSelected}
                      className="h-4 w-4 rounded border-[var(--border-soft)] bg-transparent accent-[var(--color-primary)]"
                      type="checkbox"
                      onChange={dialog.togglePageSelection}
                    />
                  ),
                  headerClassName: 'w-12 px-3',
                  className: 'px-3',
                  render: (permission) => (
                    <input
                      checked={dialog.selectedMap.has(permission.id)}
                      className="h-4 w-4 rounded border-[var(--border-soft)] bg-transparent accent-[var(--color-primary)]"
                      type="checkbox"
                      onChange={() => dialog.togglePermission(permission)}
                    />
                  ),
                },
                {
                  key: 'name',
                  header: t('permission.displayName'),
                  className: 'px-3',
                  headerClassName: 'px-3',
                  render: (permission) => (
                    <PermissionSummary
                      permission={permission}
                      secondaryClassName="line-clamp-1 text-xs text-[var(--text-secondary)]"
                    />
                  ),
                },
                {
                  key: 'code',
                  header: t('permission.code'),
                  className: 'px-3 text-[var(--text-secondary)]',
                  headerClassName: 'px-3',
                  render: (permission) => permission.code,
                },
                {
                  key: 'category',
                  header: t('permission.category'),
                  className: 'px-3 text-[var(--text-secondary)]',
                  headerClassName: 'px-3',
                  render: (permission) =>
                    getPermissionCategoryName(t, permission.category),
                },
              ]}
              empty={t('permission.assignment.empty')}
              loading={dialog.loading}
              loadingText={t('permission.loading')}
              page={dialog.page}
              pageSize={dialog.pageSize}
              pageSizeOptions={[...PERMISSION_PAGE_SIZE_OPTIONS]}
              rowKey={(permission) => permission.id}
              rows={dialog.pagePermissions}
              total={dialog.response?.total ?? 0}
              onPageChange={dialog.setPage}
              onPageSizeChange={dialog.updatePageSize}
            />
          </section>

          <section className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-lg border border-[var(--border-soft)]">
            <div className="border-b border-[var(--border-soft)] bg-[var(--bg-app-muted)] p-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  {t('permission.assignment.selectedCount', {
                    count: dialog.selectedMap.size,
                  })}
                </h3>
                <button
                  className="text-xs font-semibold text-rose-700 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={dialog.selectedMap.size === 0}
                  type="button"
                  onClick={dialog.clearSelection}
                >
                  {t('common.actions.clearAll')}
                </button>
              </div>
            </div>
            <div className="min-h-0 overflow-y-auto p-3">
              {dialog.selectedRows.length === 0 ? (
                <PanelState
                  icon={<CircleSlash className="h-5 w-5" />}
                  text={t('permission.assignment.noSelected')}
                />
              ) : (
                <div className="grid gap-2">
                  {dialog.selectedRows.map((permission) => (
                    <div
                      key={permission.id}
                      className="rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <PermissionSummary
                            permission={permission}
                            secondary="code"
                            nameClassName="text-sm font-semibold text-[var(--text-primary)]"
                          />
                        </div>
                        <button
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                          type="button"
                          onClick={() => dialog.removePermission(permission.id)}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-[var(--border-soft)] bg-[var(--bg-app-muted)] p-3 text-xs text-[var(--text-muted)]">
              {t('permission.assignment.selectionHint')}
            </div>
          </section>
        </div>

        <div className="flex justify-end gap-2">
          <button
            className="theme-button-secondary h-10 rounded-md px-4 text-sm font-semibold transition"
            disabled={pending}
            type="button"
            onClick={onClose}
          >
            <X className="mr-2 inline h-4 w-4" />
            {t('common.actions.cancel')}
          </button>
          <button
            className="theme-button-primary h-10 rounded-md px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
            disabled={pending || !role || !dialog.changed}
            type="button"
            onClick={dialog.submit}
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
                {t('common.actions.submitting')}
              </>
            ) : (
              <>
                <Plus className="mr-2 inline h-4 w-4" />
                {t('permission.actions.savePermissions')}
              </>
            )}
          </button>
        </div>
      </div>
    </DialogFrame>
  );
}
