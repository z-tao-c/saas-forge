'use client';

import { AuditLogDetailPanel } from './_components/audit-log-detail-panel';
import { AuditLogFilterBar } from './_components/audit-log-filter-bar';
import { AuditLogLayout } from './_components/audit-log-layout';
import { AuditLogTable } from './_components/audit-log-table';
import { useAuditLogList } from './_hooks/use-audit-log-list';

export default function AuditLogsPage() {
  const auditLogs = useAuditLogList();

  return (
    <AuditLogLayout
      detailOpen={auditLogs.detailOpen}
      filterBar={
        <AuditLogFilterBar
          action={auditLogs.action}
          actorType={auditLogs.actorType}
          keyword={auditLogs.keyword}
          loading={auditLogs.loading}
          outcome={auditLogs.outcome}
          resourceType={auditLogs.resourceType}
          onActionChange={auditLogs.updateAction}
          onActorTypeChange={auditLogs.updateActorType}
          onKeywordChange={auditLogs.updateKeyword}
          onOutcomeChange={auditLogs.updateOutcome}
          onRefresh={() => void auditLogs.loadAuditLogs()}
          onReset={auditLogs.resetFilters}
          onResourceTypeChange={auditLogs.updateResourceType}
        />
      }
      table={
        <AuditLogTable
          error={auditLogs.error}
          loading={auditLogs.loading}
          logs={auditLogs.logs}
          page={auditLogs.page}
          pageSize={auditLogs.pageSize}
          selectedLog={auditLogs.selectedLog}
          total={auditLogs.total}
          onPageChange={auditLogs.setPage}
          onPageSizeChange={auditLogs.updatePageSize}
          onRowClick={auditLogs.openDetail}
        />
      }
      detailPanel={
        <AuditLogDetailPanel
          log={auditLogs.selectedLog}
          onClose={() => auditLogs.setDetailOpen(false)}
        />
      }
    />
  );
}
