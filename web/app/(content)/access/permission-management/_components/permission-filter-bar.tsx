'use client';

import { Select } from '@/components/ui';
import { useI18n } from '@/i18n';
import { RefreshCw, RotateCcw, Search } from 'lucide-react';
import { getPermissionCategoryName } from '../../_utils/permission-i18n';

const filterInputClass =
  'theme-input h-11 rounded-lg px-3 text-sm outline-none transition placeholder:text-[var(--text-muted)]';

const textButtonClass =
  'theme-button-secondary inline-flex h-11 min-w-24 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50';

export function PermissionFilterBar({
  keyword,
  category,
  categories,
  loading,
  onKeywordChange,
  onCategoryChange,
  onReset,
  onRefresh,
}: {
  keyword: string;
  category: string;
  categories: string[];
  loading: boolean;
  onKeywordChange: (keyword: string) => void;
  onCategoryChange: (category: string) => void;
  onReset: () => void;
  onRefresh: () => void;
}) {
  const { t } = useI18n();

  return (
    <div className="theme-card rounded-lg p-5">
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(260px,1fr)_minmax(180px,260px)_auto_auto]">
        <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
          <span>{t('common.actions.search')}</span>
          <span className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 theme-text-dim" />
            <input
              value={keyword}
              onChange={(event) => onKeywordChange(event.target.value)}
              placeholder={t('permission.management.searchPlaceholder')}
              className={`${filterInputClass} w-full pl-9`}
            />
          </span>
        </label>

        <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
          <span>{t('permission.category')}</span>
          <Select
            value={category}
            onValueChange={onCategoryChange}
            className="h-11 rounded-lg"
          >
            <option value="">{t('permission.assignment.allCategories')}</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {getPermissionCategoryName(t, item)}
              </option>
            ))}
          </Select>
        </label>

        <button type="button" className={textButtonClass} onClick={onReset}>
          <RotateCcw className="h-4 w-4" />
          {t('common.actions.reset')}
        </button>
        <button
          type="button"
          className={textButtonClass}
          disabled={loading}
          onClick={onRefresh}
        >
          <RefreshCw className="h-4 w-4" />
          {t('common.actions.refresh')}
        </button>
      </div>
    </div>
  );
}
