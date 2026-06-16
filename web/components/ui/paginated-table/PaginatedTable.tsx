'use client';

import clsx from 'clsx';
import { Pagination, type PaginationProps } from './Pagination';
import { Table, type TableColumn, type TableProps } from './Table';

export type PaginatedTableColumn<TRow> = TableColumn<TRow>;

export type PaginatedTableProps<TRow> = Omit<TableProps<TRow>, 'className'> &
  Omit<PaginationProps, 'className'> & {
    className?: string | undefined;
  };

export function PaginatedTable<TRow>({
  rows,
  columns,
  rowKey,
  page,
  pageSize,
  total,
  pageSizeOptions,
  loading,
  empty = 'No data found.',
  loadingText,
  className,
  tableClassName,
  rowClassName,
  onRowClick,
  onPageChange,
  onPageSizeChange,
}: PaginatedTableProps<TRow>) {
  return (
    <div
      className={clsx(
        'grid min-h-0 grid-rows-[minmax(0,1fr)_auto] overflow-hidden rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)]',
        className,
      )}
    >
      <Table
        columns={columns}
        empty={empty}
        loading={loading}
        loadingText={loadingText}
        rowKey={rowKey}
        rowClassName={rowClassName}
        rows={rows}
        tableClassName={tableClassName}
        onRowClick={onRowClick}
      />
      <Pagination
        loading={loading}
        page={page}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        total={total}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
