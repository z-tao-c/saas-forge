'use client';

import type { UserListItemDto } from '@saas-forge/contracts/access/user';
import { useI18n } from '@/i18n';
import { LockKeyhole } from 'lucide-react';

export function UserStatusBadge({
  status,
  lockedUntil,
}: {
  status: UserListItemDto['status'];
  lockedUntil?: string | null | undefined;
}) {
  const { t } = useI18n();
  const config = {
    active: {
      label: t('common.status.active'),
      className: 'bg-emerald-500/10 text-emerald-500',
      icon: <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />,
    },
    locked: {
      label: lockedUntil ? t('common.status.locked') : t('common.status.locked'),
      className: 'bg-amber-500/10 text-amber-500',
      icon: <LockKeyhole className="h-3 w-3" />,
    },
    disabled: {
      label: t('common.status.disabled'),
      className: 'bg-rose-500/10 text-rose-500',
      icon: <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />,
    },
  }[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold ${config.className}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
}
