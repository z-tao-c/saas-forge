'use client';

import type { AuditLogItemDto } from '@saas-forge/contracts/audit';
import { useApiError } from '@/lib/hooks/use-api-error';
import { getAuditLogs } from '@/services/audit/api';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  PAGE_SIZE_OPTIONS,
  type AuditActionFilter,
  type AuditActorTypeFilter,
  type AuditOutcomeFilter,
  type AuditResourceTypeFilter,
} from '../_types/audit-log.types';

export function useAuditLogList() {
  const { formatApiError } = useApiError();
  const [keyword, setKeyword] = useState('');
  const [actorType, setActorType] = useState<AuditActorTypeFilter>('');
  const [action, setAction] = useState<AuditActionFilter>('');
  const [resourceType, setResourceType] = useState<AuditResourceTypeFilter>('');
  const [outcome, setOutcome] = useState<AuditOutcomeFilter>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZE_OPTIONS[1] ?? 20);
  const [response, setResponse] =
    useState<Awaited<ReturnType<typeof getAuditLogs>>>();
  const [selectedLogId, setSelectedLogId] = useState<string>();
  const [detailOpen, setDetailOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  const logs = response?.items ?? [];
  const total = response?.total ?? 0;
  const selectedLog = useMemo(
    () => logs.find((item) => item.id === selectedLogId),
    [logs, selectedLogId],
  );

  const loadAuditLogs = useCallback(async () => {
    setLoading(true);
    setError(undefined);

    try {
      const result = await getAuditLogs({
        page,
        pageSize,
        ...(keyword.trim() ? { keyword: keyword.trim() } : {}),
        ...(actorType ? { actorType } : {}),
        ...(action ? { action } : {}),
        ...(resourceType ? { resourceType } : {}),
        ...(outcome ? { outcome } : {}),
      });
      setResponse(result);
    } catch (currentError) {
      setError(formatApiError(currentError));
    } finally {
      setLoading(false);
    }
  }, [
    action,
    actorType,
    formatApiError,
    keyword,
    outcome,
    page,
    pageSize,
    resourceType,
  ]);

  useEffect(() => {
    void loadAuditLogs();
  }, [loadAuditLogs]);

  useEffect(() => {
    if (selectedLogId && !logs.some((item) => item.id === selectedLogId)) {
      setSelectedLogId(undefined);
      setDetailOpen(false);
    }
  }, [logs, selectedLogId]);

  function resetFilters() {
    setKeyword('');
    setActorType('');
    setAction('');
    setResourceType('');
    setOutcome('');
    setPage(1);
  }

  function updateKeyword(nextKeyword: string) {
    setKeyword(nextKeyword);
    setPage(1);
  }

  function updateActorType(nextActorType: AuditActorTypeFilter) {
    setActorType(nextActorType);
    setPage(1);
  }

  function updateAction(nextAction: AuditActionFilter) {
    setAction(nextAction);
    setPage(1);
  }

  function updateResourceType(nextResourceType: AuditResourceTypeFilter) {
    setResourceType(nextResourceType);
    setPage(1);
  }

  function updateOutcome(nextOutcome: AuditOutcomeFilter) {
    setOutcome(nextOutcome);
    setPage(1);
  }

  function updatePageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
  }

  function openDetail(log: AuditLogItemDto) {
    setSelectedLogId(log.id);
    setDetailOpen(true);
  }

  return {
    action,
    actorType,
    detailOpen,
    error,
    keyword,
    loading,
    logs,
    outcome,
    page,
    pageSize,
    resourceType,
    selectedLog,
    total,
    loadAuditLogs,
    openDetail,
    resetFilters,
    setDetailOpen,
    setPage,
    updateAction,
    updateActorType,
    updateKeyword,
    updateOutcome,
    updatePageSize,
    updateResourceType,
  };
}
