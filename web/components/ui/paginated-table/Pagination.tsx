'use client';

import { useI18n } from '@/i18n';
import clsx from 'clsx';
import { Select } from '../select';

export type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  pageSizeOptions?: number[] | undefined;
  loading?: boolean | undefined;
  className?: string | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange?: ((pageSize: number) => void) | undefined;
};

export function Pagination({
  page,
  pageSize,
  total,
  pageSizeOptions,
  loading,
  className,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const { t } = useI18n();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(page, 1), pageCount);
  const hasPageSizeOptions = Boolean(pageSizeOptions?.length);

  return (
    <div
      className={clsx(
        'overflow-x-auto border-t border-[var(--border-soft)] bg-[var(--bg-app-muted)] text-sm',
        className,
      )}
    >
      <div className="flex min-w-max items-center justify-between gap-4 px-3 py-3">
        <div className="flex items-center gap-3 text-[var(--text-muted)]">
          <span className="shrink-0 whitespace-nowrap">
            {t('common.table.page', { page: currentPage, pageCount })}
          </span>
          <span className="shrink-0 whitespace-nowrap">
            {t('common.table.total', { total })}
          </span>
          {hasPageSizeOptions ? (
            <label className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
              <span className="shrink-0">{t('common.table.rows')}</span>
              <Select
                className="h-9 min-w-32 rounded-xl px-3 pr-9"
                disabled={loading}
                value={pageSize}
                onValueChange={(nextPageSize) =>
                  onPageSizeChange?.(Number(nextPageSize))
                }
              >
                {pageSizeOptions?.map((option) => (
                  <option key={option} value={option}>
                    {t('common.table.perPage', { count: option })}
                  </option>
                ))}
              </Select>
            </label>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            className="theme-button-secondary inline-flex h-9 min-w-20 shrink-0 items-center justify-center whitespace-nowrap rounded-md px-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            disabled={currentPage <= 1 || loading}
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          >
            {t('common.actions.prev')}
          </button>
          <button
            className="theme-button-secondary inline-flex h-9 min-w-20 shrink-0 items-center justify-center whitespace-nowrap rounded-md px-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            disabled={currentPage >= pageCount || loading}
            type="button"
            onClick={() => onPageChange(Math.min(pageCount, currentPage + 1))}
          >
            {t('common.actions.next')}
          </button>
        </div>
      </div>
    </div>
  );
}
