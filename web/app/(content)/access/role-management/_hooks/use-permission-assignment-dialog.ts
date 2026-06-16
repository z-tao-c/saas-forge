'use client';

import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/i18n';
import { useApiError } from '@/lib/hooks/use-api-error';
import { getPermissions } from '../../../../../services/access/api';
import {
  createSelectedPermissionMap,
  havePermissionSelectionsChanged,
  removePermissionSelections,
  selectedPermissionIds as getSelectedPermissionIds,
  selectedPermissions as getSelectedPermissions,
  togglePermissionPageSelection,
  togglePermissionSelection,
  type SelectedPermissionMap,
} from '../../../../../services/access/permission-selection';
import {
  PERMISSION_PAGE_SIZE_OPTIONS,
  type PermissionListResponse,
  type PermissionRow,
  type RoleNode,
} from '../_types/role-management.types';

export function usePermissionAssignmentDialog({
  role,
  initialPermissions,
  onSubmit,
}: {
  role?: RoleNode | undefined;
  initialPermissions: PermissionRow[];
  onSubmit: (permissionIds: string[]) => void;
}) {
  const { t } = useI18n();
  const { formatApiError } = useApiError();
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(
    PERMISSION_PAGE_SIZE_OPTIONS[0] ?? 10,
  );
  const [response, setResponse] = useState<PermissionListResponse>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [selectedMap, setSelectedMap] = useState<SelectedPermissionMap>(() =>
    createSelectedPermissionMap(initialPermissions),
  );
  const initialPermissionIds = useMemo(
    () => initialPermissions.map((permission) => permission.id),
    [initialPermissions],
  );
  const selectedRows = useMemo(
    () => getSelectedPermissions(selectedMap),
    [selectedMap],
  );
  const pagePermissions = response?.items ?? [];
  const allPageSelected =
    pagePermissions.length > 0 &&
    pagePermissions.every((permission) => selectedMap.has(permission.id));
  const changed = havePermissionSelectionsChanged(
    initialPermissionIds,
    selectedMap,
  );

  useEffect(() => {
    let ignore = false;

    async function loadPermissionOptions() {
      setLoading(true);
      setError(undefined);

      try {
        const result = await getPermissions({
          page,
          pageSize,
          keyword,
          category,
        });
        if (!ignore) setResponse(result);
      } catch (loadError) {
        if (!ignore) {
          setError(
            formatApiError(loadError, 'permission.validation.listLoadFailed'),
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadPermissionOptions();

    return () => {
      ignore = true;
    };
  }, [category, keyword, page, pageSize]);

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

  function togglePageSelection() {
    setSelectedMap((current) =>
      togglePermissionPageSelection(current, pagePermissions),
    );
  }

  function togglePermission(permission: PermissionRow) {
    setSelectedMap((current) => togglePermissionSelection(current, permission));
  }

  function removePermission(permissionId: string) {
    setSelectedMap((current) =>
      removePermissionSelections(current, [permissionId]),
    );
  }

  function clearSelection() {
    setSelectedMap(new Map());
  }

  function submit() {
    if (!role) {
      setError(
        t(
          'permission.validation.selectRoleBeforeAdding',
          undefined,
          'Select a role before adding permissions.',
        ),
      );
      return;
    }

    setError(undefined);
    onSubmit(getSelectedPermissionIds(selectedMap));
  }

  return {
    keyword,
    category,
    page,
    pageSize,
    response,
    loading,
    error,
    selectedMap,
    selectedRows,
    pagePermissions,
    allPageSelected,
    changed,
    setPage,
    updateKeyword,
    updateCategory,
    updatePageSize,
    togglePageSelection,
    togglePermission,
    removePermission,
    clearSelection,
    submit,
  };
}
