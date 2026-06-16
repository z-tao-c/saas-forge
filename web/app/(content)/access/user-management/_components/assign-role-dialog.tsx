'use client';

import type {
  UserListItemDto,
  UserRoleDto,
} from '@saas-forge/contracts/access/user';
import { ModalPortal } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/paginated-table';
import { useI18n } from '@/i18n';
import { Loader2, Search, UserCog, X } from 'lucide-react';
import {
  PAGE_SIZE_OPTIONS,
  type RoleChangeSummary,
} from '../_types/user-management.types';
import { useAssignRoleDialog } from '../_hooks/use-assign-role-dialog';
import {
  filterInputClass,
  iconButtonClass,
  primaryButtonClass,
  textButtonClass,
} from './user-management-classes';

export function AssignRoleDialog({
  user,
  assignedRoles,
  targetMaxRoleRank,
  callerMaxRoleRank,
  pending,
  onClose,
  onSubmit,
}: {
  user: UserListItemDto;
  assignedRoles: UserRoleDto[];
  targetMaxRoleRank: number;
  callerMaxRoleRank?: number | undefined;
  pending: boolean;
  onClose: () => void;
  onSubmit: (
    roleIds: string[],
    changes: RoleChangeSummary,
  ) => void | Promise<void>;
}) {
  const { t } = useI18n();
  const dialog = useAssignRoleDialog({
    assignedRoles,
    targetMaxRoleRank,
    callerMaxRoleRank,
    onSubmit,
  });

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 grid place-items-center bg-[color-mix(in_srgb,var(--bg-app)_78%,transparent)] px-4 py-6 backdrop-blur-md">
        <section className="theme-card grid max-h-[calc(100vh-3rem)] w-full max-w-6xl grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-lg">
          <div className="border-b border-[var(--border-soft)] px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {t('role.actions.assignRoles')}
                </h2>
                <p className="mt-1 text-sm theme-text-muted">{user.name}</p>
              </div>
              <button
                aria-label={t('common.actions.close')}
                className={iconButtonClass}
                type="button"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid min-h-0 grid-cols-[minmax(0,1fr)_360px] gap-5 overflow-y-auto p-6 max-[860px]:grid-cols-1">
            {dialog.error ? (
              <p className="col-span-2 rounded-lg border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
                {dialog.error}
              </p>
            ) : null}

            <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">
                  {t('role.userAssignment.availableRoles')}
                </h3>
                <span className="text-sm theme-text-muted">
                  {t('role.userAssignment.totalRoles', {
                    total: dialog.response?.total ?? 0,
                  })}
                </span>
              </div>

              <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-3">
                <span className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 theme-text-dim" />
                  <input
                    value={dialog.keyword}
                    onChange={(event) =>
                      dialog.updateKeyword(event.target.value)
                    }
                    placeholder={t('role.userAssignment.searchPlaceholder')}
                    className={`${filterInputClass} w-full pl-9`}
                  />
                </span>

                <div className="min-h-0 overflow-y-auto rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3">
                  {dialog.loading ? (
                    <div className="flex h-64 items-center justify-center gap-2 text-sm theme-text-muted">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t('common.actions.loading')}
                    </div>
                  ) : dialog.roles.length === 0 ? (
                    <div className="flex h-64 items-center justify-center text-sm theme-text-muted">
                      {t('role.empty')}
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {dialog.roles.map((role) => {
                        const selected = dialog.selectedRoleIds.has(role.id);
                        const disabled =
                          callerMaxRoleRank !== undefined &&
                          role.rank > callerMaxRoleRank;

                        return (
                          <label
                            key={role.id}
                            className={`flex cursor-pointer items-start gap-4 rounded-lg border p-4 transition ${
                              selected
                                ? 'border-[var(--border-strong)] bg-[var(--bg-surface-hover)]'
                                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]'
                            } ${disabled ? 'cursor-not-allowed opacity-45' : ''}`}
                          >
                            <input
                              checked={selected}
                              className="mt-1 h-4 w-4 rounded border-[var(--border-soft)] bg-transparent accent-[var(--color-primary)]"
                              disabled={disabled}
                              type="checkbox"
                              onChange={() => dialog.toggleRole(role)}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold">
                                  {role.name}
                                </span>
                                <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-1 text-xs theme-text-muted">
                                  {role.code}
                                </span>
                                <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-1 text-xs theme-text-muted">
                                  {t('role.userAssignment.rank', {
                                    rank: role.rank,
                                  })}
                                </span>
                              </div>
                              <p className="mt-2 text-sm leading-6 theme-text-muted">
                                {role.description ||
                                  t('common.value.noDescription')}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <aside className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)]">
              <div className="border-b border-[var(--border-soft)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">
                    {t('role.userAssignment.selectedRoles')}
                  </h3>
                  <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium theme-text-muted">
                    {dialog.selectedRoleIds.size}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-emerald-500/10 px-3 py-2 text-emerald-500">
                    {t('role.userAssignment.addedCount', {
                      count: dialog.previewAddNames.length,
                    })}
                  </div>
                  <div className="rounded-lg bg-rose-500/10 px-3 py-2 text-rose-500">
                    {t('role.userAssignment.removedCount', {
                      count: dialog.previewRemoveNames.length,
                    })}
                  </div>
                </div>
              </div>

              <div className="min-h-0 overflow-y-auto p-3">
                {dialog.selectedRoles.length === 0 ? (
                  <div className="flex h-full min-h-48 items-center justify-center text-sm theme-text-muted">
                    {t('role.userAssignment.noRolesSelected')}
                  </div>
                ) : (
                  <div className="grid gap-2">
                    {dialog.selectedRoles.map((role) => {
                      const newlyAdded = !dialog.assignedRoleIdSet.has(
                        role.roleId,
                      );
                      const removable =
                        callerMaxRoleRank === undefined ||
                        (targetMaxRoleRank <= callerMaxRoleRank &&
                          role.rank <= callerMaxRoleRank);

                      return (
                        <div
                          key={role.roleId}
                          className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-elevated)] p-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium">{role.name}</span>
                                {newlyAdded ? (
                                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-500">
                                    {t('common.change.added')}
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-1 flex flex-wrap gap-2 text-xs theme-text-muted">
                                {role.code ? <span>{role.code}</span> : null}
                                <span>
                                  {t('role.userAssignment.rank', {
                                    rank: role.rank,
                                  })}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] transition hover:bg-rose-500/10 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                              disabled={!removable}
                              title={
                                removable
                                  ? t('role.userAssignment.removeRole')
                                  : t(
                                      'role.userAssignment.cannotRemoveHighRank',
                                    )
                              }
                              onClick={() =>
                                dialog.removeSelectedRole(role.roleId)
                              }
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                          {role.description ? (
                            <p className="mt-2 line-clamp-2 text-xs leading-5 theme-text-muted">
                              {role.description}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="border-t border-[var(--border-soft)] p-4 text-xs theme-text-muted">
                {dialog.previewAddNames.length ||
                dialog.previewRemoveNames.length ? (
                  <div className="grid gap-2">
                    <p className="break-words text-emerald-500">
                      {t('role.userAssignment.addedSummary', {
                        names:
                          dialog.previewAddNames.join(', ') ||
                          t('common.value.none'),
                      })}
                    </p>
                    <p className="break-words text-rose-500">
                      {t('role.userAssignment.removedSummary', {
                        names:
                          dialog.previewRemoveNames.join(', ') ||
                          t('common.value.none'),
                      })}
                    </p>
                  </div>
                ) : (
                  <p>{t('role.userAssignment.selectionUnchanged')}</p>
                )}
              </div>
            </aside>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] px-6 py-4">
            <Pagination
              className="min-w-0 flex-1 !border-t-0 !bg-transparent"
              loading={dialog.loading}
              page={dialog.page}
              pageSize={dialog.pageSize}
              pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
              total={dialog.response?.total ?? 0}
              onPageChange={dialog.setPage}
              onPageSizeChange={dialog.updatePageSize}
            />

            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                className={textButtonClass}
                disabled={pending}
                type="button"
                onClick={onClose}
              >
                {t('common.actions.cancel')}
              </button>
              <button
                className={primaryButtonClass}
                disabled={pending || !dialog.changed}
                type="button"
                onClick={dialog.submitRoleChanges}
              >
                {pending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserCog className="h-4 w-4" />
                )}
                {t('role.actions.saveRoles')}
              </button>
            </div>
          </div>
        </section>
      </div>
    </ModalPortal>
  );
}
