'use client';

import type { PermissionDto } from '@saas-forge/contracts/access/permission';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/utils/date-time';
import { KeyRound, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { PermissionCodeBadge } from '../../_components/permission-display';
import {
  getPermissionCategoryName,
  getPermissionDescription,
  getPermissionName,
} from '../../_utils/permission-i18n';

export function PermissionDetailPanel({
  permission,
  onClose,
}: {
  permission?: PermissionDto | undefined;
  onClose: () => void;
}) {
  const { t } = useI18n();

  return (
    <aside className="theme-card grid min-h-0 max-h-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg">
      <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-6 py-5">
        <h2 className="text-lg font-semibold">
          {t('permission.detail.title')}
        </h2>
        <button
          type="button"
          className="theme-button-secondary inline-flex h-10 w-10 items-center justify-center rounded-lg transition"
          aria-label={t('common.actions.close')}
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {!permission ? (
        <div className="flex items-center justify-center text-sm theme-text-muted">
          {t('permission.detail.selectPermission')}
        </div>
      ) : (
        <div className="min-h-0 overflow-auto px-6 py-5">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--color-primary)]">
              <KeyRound className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-xl font-semibold">
                {getPermissionName(t, permission)}
              </h3>
              <p className="mt-1 break-all text-sm theme-text-muted">
                {permission.id}
              </p>
            </div>
          </div>

          <section className="space-y-3 py-5">
            <h4 className="font-semibold">
              {t('permission.detail.basicInfo')}
            </h4>
            <DetailRow
              label={t('permission.code')}
              value={<PermissionCodeBadge value={permission.code} />}
            />
            <DetailRow
              label={t('permission.category')}
              value={getPermissionCategoryName(t, permission.category)}
            />
            <DetailRow
              label={t('permission.description')}
              value={
                getPermissionDescription(t, permission) ||
                t('common.value.noDescription')
              }
            />
            <DetailRow
              label={t('permission.createdAt')}
              value={formatDateTime(permission.createAt)}
            />
            <DetailRow
              label={t('permission.updatedAt')}
              value={formatDateTime(permission.updateAt)}
            />
          </section>
        </div>
      )}
    </aside>
  );
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-4 text-sm">
      <span className="theme-text-muted">{label}:</span>
      <span className="min-w-0 break-words">{value}</span>
    </div>
  );
}
