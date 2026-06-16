'use client';

import { Select } from '@/components/ui';
import { useI18n } from '@/i18n';
import { RotateCcw, Search } from 'lucide-react';
import type {
  RoleOptionDto,
  UserStatusFilter,
} from '../_types/user-management.types';
import { STATUS_OPTIONS } from '../_utils/user-status';
import { filterInputClass, textButtonClass } from './user-management-classes';

export function UserFilterBar({
  keyword,
  status,
  roleId,
  roleOptions,
  rolesLoading,
  onKeywordChange,
  onStatusChange,
  onRoleChange,
  onReset,
}: {
  keyword: string;
  status: UserStatusFilter;
  roleId: string;
  roleOptions: RoleOptionDto[];
  rolesLoading: boolean;
  onKeywordChange: (keyword: string) => void;
  onStatusChange: (status: UserStatusFilter) => void;
  onRoleChange: (roleId: string) => void;
  onReset: () => void;
}) {
  const { t } = useI18n();

  return (
    <div className="theme-card rounded-lg p-5">
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_minmax(150px,180px)_minmax(180px,220px)_auto]">
        <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
          <span>{t('common.actions.search')}</span>
          <span className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 theme-text-dim" />
            <input
              value={keyword}
              onChange={(event) => onKeywordChange(event.target.value)}
              placeholder={t('user.filters.searchPlaceholder')}
              className={`${filterInputClass} w-full pl-9`}
            />
          </span>
        </label>

        <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
          <span>{t('user.status')}</span>
          <Select
            value={status ?? ''}
            onValueChange={(nextStatus) =>
              onStatusChange(nextStatus as UserStatusFilter)
            }
            className="h-11 rounded-lg"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.labelKey)}
              </option>
            ))}
          </Select>
        </label>

        <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
          <span>{t('role.entity')}</span>
          <Select
            value={roleId}
            onValueChange={onRoleChange}
            className="h-11 rounded-lg"
            disabled={rolesLoading}
          >
            <option value="">{t('role.all')}</option>
            {roleOptions.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </Select>
        </label>

        <button
          type="button"
          className={`${textButtonClass} w-full sm:w-auto`}
          onClick={onReset}
        >
          <RotateCcw className="h-4 w-4" />
          {t('common.actions.reset')}
        </button>
      </div>
    </div>
  );
}
