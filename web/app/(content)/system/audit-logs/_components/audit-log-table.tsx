'use client';

import type { AuditLogItemDto } from '@saas-forge/contracts/audit';
import {
  PaginatedTable,
  type PaginatedTableColumn,
} from '@/components/ui/paginated-table';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/utils/date-time';
import { useMemo } from 'react';
import { PAGE_SIZE_OPTIONS } from '../_types/audit-log.types';
import {
  formatCodeLabel,
  getAuditActionI18nKey,
} from '../_utils/audit-log-options';
import { AuditCodeBadge, AuditOutcomeBadge } from './audit-log-badges';

export function AuditLogTable({
  logs,
  total,
  error,
  loading,
  page,
  pageSize,
  selectedLog,
  onPageChange,
  onPageSizeChange,
  onRowClick,
}: {
  logs: AuditLogItemDto[];
  total: number;
  error?: string | undefined;
  loading: boolean;
  page: number;
  pageSize: number;
  selectedLog?: AuditLogItemDto | undefined;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onRowClick: (log: AuditLogItemDto) => void;
}) {
  const { t } = useI18n();
  const columns = useMemo<PaginatedTableColumn<AuditLogItemDto>[]>(
    () => [
      {
        key: 'createdAt',
        header: t('audit.createdAt'),
        headerClassName: 'w-[13%]',
        className: 'w-[13%] theme-text-muted',
        render: (log) => formatDateTime(log.createdAt),
      },
      {
        key: 'outcome',
        header: t('audit.outcome'),
        headerClassName: 'w-[9%]',
        className: 'w-[9%]',
        render: (log) => (
          <AuditOutcomeBadge
            outcome={log.outcome}
            label={t(`audit.outcomes.${log.outcome}`)}
          />
        ),
      },
      {
        key: 'actor',
        header: t('audit.actor'),
        headerClassName: 'w-[19%]',
        className: 'w-[19%]',
        render: (log) => (
          <span className="block min-w-0">
            <span className="block font-semibold">
              {t(
                `audit.actorTypes.${log.actorType}`,
                {},
                formatCodeLabel(log.actorType),
              )}
            </span>
            <span className="block truncate text-xs theme-text-muted">
              {log.actorId ?? '-'}
            </span>
          </span>
        ),
      },
      {
        key: 'action',
        header: t('audit.actionLabel'),
        headerClassName: 'w-[14%]',
        className: 'w-[14%]',
        render: (log) => (
          <AuditCodeBadge
            value={t(
              getAuditActionI18nKey(log.action),
              {},
              formatCodeLabel(log.action),
            )}
          />
        ),
      },
      {
        key: 'resource',
        header: t('audit.resource'),
        headerClassName: 'w-[19%]',
        className: 'w-[19%]',
        render: (log) => (
          <span className="block min-w-0">
            <span className="block font-semibold">
              {t(
                `audit.resourceTypes.${log.resourceType}`,
                {},
                formatCodeLabel(log.resourceType),
              )}
            </span>
            <span className="block truncate text-xs theme-text-muted">
              {log.resourceId ?? '-'}
            </span>
          </span>
        ),
      },
      {
        key: 'traceId',
        header: t('audit.traceId'),
        headerClassName: 'w-[10%]',
        className: 'w-[10%] theme-text-muted',
        render: (log) => (
          <span className="block min-w-0 truncate">{log.traceId ?? '-'}</span>
        ),
      },
      {
        key: 'message',
        header: t('audit.message'),
        headerClassName: 'w-[16%]',
        className: 'w-[16%] theme-text-muted',
        render: (log) => (
          <span className="block min-w-0 truncate">
            {log.message ?? log.reason ?? '-'}
          </span>
        ),
      },
    ],
    [t],
  );

  return (
    <PaginatedTable
      className="theme-card rounded-lg"
      columns={columns}
      empty={
        error ? (
          <span className="text-rose-500">{error}</span>
        ) : (
          t('audit.empty')
        )
      }
      loading={loading}
      page={page}
      pageSize={pageSize}
      pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
      rowKey={(log) => log.id}
      rows={error ? [] : logs}
      tableClassName="table-fixed"
      total={total}
      rowClassName={(log) =>
        log.id === selectedLog?.id ? 'bg-[var(--bg-surface-hover)]' : undefined
      }
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      onRowClick={onRowClick}
    />
  );
}
