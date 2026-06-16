'use client';

import type { PermissionDto } from '@saas-forge/contracts/access/permission';
import { useApiError } from '@/lib/hooks/use-api-error';
import { getPermissions } from '@/services/access/api';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PERMISSION_PAGE_SIZE_OPTIONS } from '../_types/permission-management.types';

export function usePermissionManagementList() {
  const { formatApiError } = useApiError();
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(
    PERMISSION_PAGE_SIZE_OPTIONS[1] ?? 20,
  );
  const [response, setResponse] =
    useState<Awaited<ReturnType<typeof getPermissions>>>();
  const [selectedPermissionId, setSelectedPermissionId] = useState<string>();
  const [detailOpen, setDetailOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  const permissions = response?.items ?? [];
  const total = response?.total ?? 0;
  const categories = response?.categories ?? [];
  const selectedPermission = useMemo(
    () => permissions.find((item) => item.id === selectedPermissionId),
    [permissions, selectedPermissionId],
  );

  const loadPermissions = useCallback(async () => {
    setLoading(true);
    setError(undefined);

    try {
      const result = await getPermissions({
        page,
        pageSize,
        ...(keyword.trim() ? { keyword: keyword.trim() } : {}),
        ...(category ? { category } : {}),
      });
      setResponse(result);
    } catch (currentError) {
      setError(formatApiError(currentError));
    } finally {
      setLoading(false);
    }
  }, [category, formatApiError, keyword, page, pageSize]);

  useEffect(() => {
    void loadPermissions();
  }, [loadPermissions]);

  useEffect(() => {
    if (
      selectedPermissionId &&
      !permissions.some((item) => item.id === selectedPermissionId)
    ) {
      setSelectedPermissionId(undefined);
      setDetailOpen(false);
    }
  }, [permissions, selectedPermissionId]);

  function resetFilters() {
    setKeyword('');
    setCategory('');
    setPage(1);
  }

  function updateKeyword(nextKeyword: string) {
    setKeyword(nextKeyword);
    setPage(1);
  }

  function updateCategory(nextCategory: string) {
    setCategory(nextCategory);
    setPage(1);
  }

  function updatePageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
  }

  function openDetail(permission: PermissionDto) {
    setSelectedPermissionId(permission.id);
    setDetailOpen(true);
  }

  return {
    categories,
    category,
    detailOpen,
    error,
    keyword,
    loading,
    page,
    pageSize,
    permissions,
    selectedPermission,
    total,
    loadPermissions,
    openDetail,
    resetFilters,
    setDetailOpen,
    setPage,
    updateCategory,
    updateKeyword,
    updatePageSize,
  };
}

