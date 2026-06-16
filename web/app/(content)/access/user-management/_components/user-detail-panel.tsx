'use client';

import { PermissionCodes } from '@saas-forge/contracts/authz';
import type {
  UserListItemDto,
  UserRoleAccessDto,
} from '@saas-forge/contracts/access/user';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/utils/date-time';
import { Loader2, ShieldCheck, UserCog, X } from 'lucide-react';
import { Permission } from '../../../_components/permission';
import { getPermissionCategoryName } from '../../_utils/permission-i18n';
import type { PermissionCategoryGroup } from '../_types/user-management.types';
import { maskPhone } from '../_utils/user-format';
import { DetailRow } from './detail-row';
import { iconButtonClass, textButtonClass } from './user-management-classes';
import { UserAvatar } from './user-avatar';
import { UserRoleBadge } from './user-role-badge';
import { UserStatusBadge } from './user-status-badge';

export function UserDetailPanel({
  user,
  access,
  groupedPermissions,
  loading,
  onAssign,
}: {
  user?: UserListItemDto | undefined;
  access?: UserRoleAccessDto | undefined;
  groupedPermissions: PermissionCategoryGroup[];
  loading: boolean;
  onAssign: () => void;
}) {
  const { t } = useI18n();

  return (
    <aside className="theme-card grid min-h-0 max-h-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg">
      <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-6 py-5">
        <h2 className="text-lg font-semibold">{t('user.detail.title')}</h2>
        <button type="button" className={iconButtonClass} disabled>
          <X className="h-4 w-4" />
        </button>
      </div>

      {!user ? (
        <div className="flex items-center justify-center text-sm theme-text-muted">
          {t('user.detail.selectUser')}
        </div>
      ) : (
        <div className="min-h-0 overflow-auto px-6 py-5">
          <div className="flex items-center gap-4">
            <UserAvatar user={user} size="lg" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-xl font-semibold">{user.name}</h3>
                <UserStatusBadge
                  status={user.status}
                  lockedUntil={user.lockedUntil}
                />
              </div>
              <p className="mt-1 text-sm theme-text-muted">ID: {user.id}</p>
              <p className="mt-1 truncate text-sm theme-text-muted">
                {user.email}
              </p>
              <p className="mt-1 text-sm theme-text-muted">
                {maskPhone(user.phoneNumber)}
              </p>
            </div>
          </div>

          <div className="mt-6 border-b border-[var(--border-soft)]">
            <div className="inline-flex border-b-2 border-[var(--color-primary)] px-1 pb-3 text-sm font-semibold text-[var(--color-primary)]">
              {t('user.basicInfo')}
            </div>
          </div>

          <section className="space-y-3 py-5">
            <h4 className="font-semibold">{t('user.basicInfo')}</h4>
            <DetailRow label={t('user.name')} value={user.name} />
            <DetailRow label={t('user.email')} value={user.email} />
            <DetailRow
              label={t('user.phone')}
              value={maskPhone(user.phoneNumber)}
            />
            <DetailRow
              label={t('user.status')}
              value={
                <UserStatusBadge
                  status={user.status}
                  lockedUntil={user.lockedUntil}
                />
              }
            />
            <DetailRow
              label={t('user.createdAt')}
              value={formatDateTime(user.createdAt)}
            />
            <DetailRow
              label={t('user.updatedAt')}
              value={formatDateTime(user.updatedAt)}
            />
          </section>

          <section className="border-t border-[var(--border-soft)] py-5">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-semibold">{t('role.info')}</h4>
              <Permission
                permissions={[
                  PermissionCodes.USER_ROLE_ASSIGN,
                ]}
              >
                <button
                  type="button"
                  className={textButtonClass}
                  onClick={onAssign}
                >
                  <UserCog className="h-4 w-4" />
                  {t('role.actions.assignRoles')}
                </button>
              </Permission>
            </div>
            <div className="flex flex-wrap gap-2">
              {access?.roles.length
                ? access.roles.map((role) => (
                    <UserRoleBadge key={role.roleId} name={role.name} />
                  ))
                : user.roles.map((role) => (
                    <UserRoleBadge key={role.id} name={role.name} />
                  ))}
              {!user.roles.length && !access?.roles.length ? (
                <span className="text-sm theme-text-muted">
                  {t('role.empty')}
                </span>
              ) : null}
            </div>
          </section>

          <section className="border-t border-[var(--border-soft)] py-5">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
              <h4 className="font-semibold">
                {t('permission.previewFromRoles')}
              </h4>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin theme-text-muted" />
              ) : null}
            </div>
            <div className="space-y-3">
              {groupedPermissions.length ? (
                groupedPermissions.map((group) => (
                  <div
                    key={group.category}
                    className="rounded-lg border border-[var(--border-soft)] p-3"
                  >
                    <div className="mb-2 font-medium">
                      {getPermissionCategoryName(t, group.category)}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.permissions.map((permission) => (
                        <span
                          key={permission.id}
                          className="rounded-md bg-[var(--bg-elevated)] px-2 py-1 text-xs theme-text-muted"
                        >
                          {permission.code}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm theme-text-muted">
                  {t('permission.empty')}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </aside>
  );
}
