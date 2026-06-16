'use client';

import type { UserListItemDto } from '@saas-forge/contracts/access/user';
import { useApiError } from '@/lib/hooks/use-api-error';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getRoleOptions,
  getUsers,
} from '../../../../../services/access/api';
import {
  PAGE_SIZE_OPTIONS,
  type RoleOptionDto,
  type UserStatusFilter,
} from '../_types/user-management.types';
import { areSetsEqual } from '../_utils/user-role';

export function useUserManagementList() {
  const { formatApiError } = useApiError();
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<UserStatusFilter>('');
  const [roleId, setRoleId] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZE_OPTIONS[0] ?? 10);
  const [usersResponse, setUsersResponse] =
    useState<Awaited<ReturnType<typeof getUsers>>>();
  const [roleOptions, setRoleOptions] = useState<RoleOptionDto[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>();
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [usersLoading, setUsersLoading] = useState(true);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [error, setError] = useState<string>();

  const users = usersResponse?.items ?? [];
  const total = usersResponse?.total ?? 0;
  const selectedUser = useMemo(
    () => users.find((item) => item.id === selectedUserId) ?? users[0],
    [selectedUserId, users],
  );
  const selectedUsers = useMemo(
    () => users.filter((item) => selectedUserIds.has(item.id)),
    [selectedUserIds, users],
  );
  const allPageSelected =
    users.length > 0 && users.every((item) => selectedUserIds.has(item.id));
  const somePageSelected = users.some((item) =>
    selectedUserIds.has(item.id),
  );

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setError(undefined);

    try {
      const result = await getUsers({
        page,
        pageSize,
        ...(keyword.trim() ? { keyword: keyword.trim() } : {}),
        ...(status ? { status } : {}),
        ...(roleId ? { roleId } : {}),
      });
      setUsersResponse(result);
    } catch (currentError) {
      setError(formatApiError(currentError));
    } finally {
      setUsersLoading(false);
    }
  }, [formatApiError, keyword, page, pageSize, roleId, status]);

  const loadRoleOptions = useCallback(async () => {
    setRolesLoading(true);

    try {
      const result = await getRoleOptions({ page: 1, pageSize: 100 });
      setRoleOptions(result.items);
    } catch {
      setRoleOptions([]);
    } finally {
      setRolesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoleOptions();
  }, [loadRoleOptions]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!users.length) {
      setSelectedUserId(undefined);
      return;
    }

    if (
      !selectedUserId ||
      !users.some((item) => item.id === selectedUserId)
    ) {
      setSelectedUserId(users[0]?.id);
    }
  }, [selectedUserId, users]);

  useEffect(() => {
    setSelectedUserIds((current) => {
      const currentPageUserIds = new Set(users.map((item) => item.id));
      const next = new Set(
        [...current].filter((userId) => currentPageUserIds.has(userId)),
      );
      return areSetsEqual(current, next) ? current : next;
    });
  }, [users]);

  function resetFilters() {
    setKeyword('');
    setStatus('');
    setRoleId('');
    setPage(1);
  }

  function updateKeyword(nextKeyword: string) {
    setKeyword(nextKeyword);
    setPage(1);
  }

  function updateStatus(nextStatus: UserStatusFilter) {
    setStatus(nextStatus);
    setPage(1);
  }

  function updateRole(nextRoleId: string) {
    setRoleId(nextRoleId);
    setPage(1);
  }

  function updatePageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
  }

  function toggleUserSelected(userId: string) {
    setSelectedUserIds((current) => {
      const next = new Set(current);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  }

  function togglePageSelected() {
    setSelectedUserIds((current) => {
      const next = new Set(current);
      if (allPageSelected) {
        users.forEach((item) => next.delete(item.id));
      } else {
        users.forEach((item) => next.add(item.id));
      }
      return next;
    });
  }

  function replaceUserInList(user: UserListItemDto) {
    setUsersResponse((current) =>
      current
        ? {
            ...current,
            items: current.items.map((item) =>
              item.id === user.id ? user : item,
            ),
          }
        : current,
    );
  }

  return {
    keyword,
    status,
    roleId,
    page,
    pageSize,
    usersResponse,
    users,
    total,
    roleOptions,
    selectedUser,
    selectedUserId,
    selectedUserIds,
    selectedUsers,
    allPageSelected,
    somePageSelected,
    usersLoading,
    rolesLoading,
    error,
    setPage,
    setSelectedUserId,
    setSelectedUserIds,
    setUsersResponse,
    loadUsers,
    resetFilters,
    updateKeyword,
    updateStatus,
    updateRole,
    updatePageSize,
    toggleUserSelected,
    togglePageSelected,
    replaceUserInList,
  };
}
