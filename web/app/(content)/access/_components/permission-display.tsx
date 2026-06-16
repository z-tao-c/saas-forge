'use client';

import type { PermissionDto } from '@saas-forge/contracts/access/permission';
import { useI18n } from '@/i18n';
import {
  getPermissionDescription,
  getPermissionName,
} from '../_utils/permission-i18n';

type PermissionSummarySecondary = 'code' | 'description' | 'id' | 'none';

export function PermissionCodeBadge({ value }: { value: string }) {
  return (
    <span className="inline-flex max-w-full items-center rounded-md bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
      <span className="truncate">{value}</span>
    </span>
  );
}

export function PermissionSummary({
  permission,
  secondary = 'description',
  nameClassName = 'font-semibold text-[var(--text-primary)]',
  secondaryClassName = 'text-xs text-[var(--text-secondary)]',
}: {
  permission: PermissionDto;
  secondary?: PermissionSummarySecondary | undefined;
  nameClassName?: string | undefined;
  secondaryClassName?: string | undefined;
}) {
  const { t } = useI18n();
  const secondaryText = getSecondaryText(permission, secondary, t);

  return (
    <span className="block min-w-0">
      <span className={`block truncate ${nameClassName}`}>
        {getPermissionName(t, permission)}
      </span>
      {secondaryText ? (
        <span className={`block truncate ${secondaryClassName}`}>
          {secondaryText}
        </span>
      ) : null}
    </span>
  );
}

function getSecondaryText(
  permission: PermissionDto,
  secondary: PermissionSummarySecondary,
  t: ReturnType<typeof useI18n>['t'],
) {
  if (secondary === 'code') {
    return permission.code;
  }

  if (secondary === 'id') {
    return permission.id;
  }

  if (secondary === 'description') {
    return (
      getPermissionDescription(t, permission) || t('common.value.noDescription')
    );
  }

  return '';
}
