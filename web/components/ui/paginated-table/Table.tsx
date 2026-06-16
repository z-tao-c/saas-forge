'use client';

import { useI18n } from '@/i18n';
import clsx from 'clsx';
import type { ReactNode } from 'react';

export type TableColumn<TRow> = {
  key: string;
  header: ReactNode;
  render: (row: TRow) => ReactNode;
  className?: string | undefined;
  headerClassName?: string | undefined;
};

export type TableProps<TRow> = {
  rows: TRow[];
  columns: TableColumn<TRow>[];
  rowKey: (row: TRow) => string;
  loading?: boolean | undefined;
  empty?: ReactNode;
  loadingText?: string | undefined;
  className?: string | undefined;
  tableClassName?: string | undefined;
  rowClassName?: ((row: TRow) => string | undefined) | undefined;
  onRowClick?: ((row: TRow) => void) | undefined;
};

export function Table<TRow>({
  rows,
  columns,
  rowKey,
  loading,
  empty = 'No data found.',
  loadingText,
  className,
  tableClassName,
  rowClassName,
  onRowClick,
}: TableProps<TRow>) {
  const { t } = useI18n();

  return (
    <div className={clsx('min-h-0 overflow-auto', className)}>
      <table
        className={clsx(
          'min-w-full divide-y divide-[var(--border-soft)] text-sm',
          tableClassName,
        )}
      >
        <thead className="sticky top-0 z-10 bg-[var(--bg-app-muted)] text-xs uppercase tracking-wide">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={clsx(
                  'px-4 py-3 text-left font-bold text-[var(--text-muted)]',
                  column.headerClassName,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-soft)] bg-[var(--bg-surface)]">
          {loading ? (
            <tr>
              <td
                className="px-4 py-14 text-center text-sm font-semibold text-[var(--text-muted)]"
                colSpan={columns.length}
              >
                {loadingText ?? t('common.actions.loading')}
              </td>
            </tr>
          ) : null}
          {!loading && rows.length === 0 ? (
            <tr>
              <td
                className="px-4 py-14 text-center text-sm font-semibold text-[var(--text-muted)]"
                colSpan={columns.length}
              >
                {empty}
              </td>
            </tr>
          ) : null}
          {!loading
            ? rows.map((row) => (
                <tr
                  key={rowKey(row)}
                  className={clsx(
                    'transition hover:bg-[var(--bg-surface-hover)]',
                    onRowClick && 'cursor-pointer',
                    rowClassName?.(row),
                  )}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={() => onRowClick?.(row)}
                  onKeyDown={(event) => {
                    if (!onRowClick) {
                      return;
                    }

                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onRowClick(row);
                    }
                  }}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={clsx('px-4 py-3', column.className)}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            : null}
        </tbody>
      </table>
    </div>
  );
}
