'use client';

import type { UserRoleDto } from '@saas-forge/contracts/access/user';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { useApiError } from '@/lib/hooks/use-api-error';
import { useEffect, useMemo, useState } from 'react';
import { getRoleOptions } from '../../../../../services/access/api';
import {
  PAGE_SIZE_OPTIONS,
  type RoleChangeSummary,
  type RoleOptionDto,
} from '../_types/user-management.types';
import { areSetsEqual } from '../_utils/user-role';

type RoleMeta = {
  name: string;
  rank: number;
  code?: string | undefined;
  description?: string | null | undefined;
};

export function useAssignRoleDialog({
  assignedRoles,
  targetMaxRoleRank,
  callerMaxRoleRank,
  onSubmit,
}: {
  assignedRoles: UserRoleDto[];
  targetMaxRoleRank: number;
  callerMaxRoleRank?: number | undefined;
  onSubmit: (
    roleIds: string[],
    changes: RoleChangeSummary,
  ) => void | Promise<void>;
}) {
  const { t } = useI18n();
  const { formatApiError } = useApiError();
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZE_OPTIONS[0] ?? 10);
  const [response, setResponse] =
    useState<Awaited<ReturnType<typeof getRoleOptions>>>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [selectedRoleIds, setSelectedRoleIds] = useState<Set<string>>(
    () => new Set(assignedRoles.map((item) => item.roleId)),
  );
  const [roleMetaById, setRoleMetaById] = useState<Map<string, RoleMeta>>(
    () =>
      new Map(
        assignedRoles.map((item) => [
          item.roleId,
          {
            name: item.name,
            rank: item.rank,
            code: item.code,
            description: item.description,
          },
        ]),
      ),
  );

  const assignedRoleIdSet = useMemo(
    () => new Set(assignedRoles.map((item) => item.roleId)),
    [assignedRoles],
  );
  const roles = response?.items ?? [];
  const changed = !areSetsEqual(assignedRoleIdSet, selectedRoleIds);
  const selectedRoles = useMemo(
    () =>
      [...selectedRoleIds]
        .map((roleId) => ({
          roleId,
          name: roleMetaById.get(roleId)?.name ?? roleId,
          rank: roleMetaById.get(roleId)?.rank ?? 0,
          code: roleMetaById.get(roleId)?.code,
          description: roleMetaById.get(roleId)?.description,
        }))
        .sort(
          (left, right) =>
            right.rank - left.rank || left.name.localeCompare(right.name),
        ),
    [roleMetaById, selectedRoleIds],
  );
  const previewAddNames = selectedRoles
    .filter((role) => !assignedRoleIdSet.has(role.roleId))
    .map((role) => role.name);
  const previewRemoveNames = assignedRoles
    .filter((role) => !selectedRoleIds.has(role.roleId))
    .map((role) => role.name);

  useEffect(() => {
    let ignore = false;

    async function loadRoles() {
      setLoading(true);
      setError(undefined);

      try {
        const result = await getRoleOptions({
          page,
          pageSize,
          ...(keyword.trim() ? { keyword: keyword.trim() } : {}),
        });
        if (!ignore) {
          setResponse(result);
        }
      } catch (currentError) {
        if (!ignore) {
          setError(formatApiError(currentError));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadRoles();

    return () => {
      ignore = true;
    };
  }, [formatApiError, keyword, page, pageSize]);

  useEffect(() => {
    setRoleMetaById((current) => {
      const next = new Map(current);
      for (const role of assignedRoles) {
        next.set(role.roleId, {
          name: role.name,
          rank: role.rank,
          code: role.code,
          description: role.description,
        });
      }
      for (const role of roles) {
        next.set(role.id, {
          name: role.name,
          rank: role.rank,
          code: role.code,
          description: role.description,
        });
      }
      return next;
    });
  }, [assignedRoles, roles]);

  function updateKeyword(nextKeyword: string) {
    setKeyword(nextKeyword);
    setPage(1);
  }

  function updatePageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
  }

  function toggleRole(role: RoleOptionDto) {
    if (callerMaxRoleRank === undefined) {
      notice.error(t('user.validation.accessSnapshotUnavailable'), {
        duration: 3,
      });
      return;
    }

    if (targetMaxRoleRank > callerMaxRoleRank) {
      notice.error(t('user.validation.cannotModifyHigherRankUser'), {
        duration: 4,
      });
      return;
    }

    if (role.rank > callerMaxRoleRank) {
      notice.error(
        t('user.validation.roleRankLimitAssignRemove', {
          rank: callerMaxRoleRank,
        }),
        { duration: 4 },
      );
      return;
    }

    setSelectedRoleIds((current) => {
      const next = new Set(current);
      if (next.has(role.id)) {
        next.delete(role.id);
      } else {
        next.add(role.id);
      }
      return next;
    });
  }

  function removeSelectedRole(roleId: string) {
    const role = assignedRoles.find((item) => item.roleId === roleId);
    if (
      role &&
      callerMaxRoleRank !== undefined &&
      (targetMaxRoleRank > callerMaxRoleRank || role.rank > callerMaxRoleRank)
    ) {
      notice.error(
        t('user.validation.roleRankLimitRemove', {
          rank: callerMaxRoleRank,
        }),
        { duration: 4 },
      );
      return;
    }

    setSelectedRoleIds((current) => {
      const next = new Set(current);
      next.delete(roleId);
      return next;
    });
  }

  function submitRoleChanges() {
    const addNames = [...selectedRoleIds]
      .filter((currentRoleId) => !assignedRoleIdSet.has(currentRoleId))
      .map(
        (currentRoleId) =>
          roleMetaById.get(currentRoleId)?.name ?? currentRoleId,
      );
    const removedRoles = assignedRoles.filter(
      (role) => !selectedRoleIds.has(role.roleId),
    );
    const removeNames = removedRoles.map((role) => role.name);
    const highRankRemoveNames = removedRoles
      .filter((role) => role.rank >= 80)
      .map((role) => `${role.name} (rank ${role.rank})`);

    onSubmit([...selectedRoleIds], {
      addNames,
      removeNames,
      highRankRemoveNames,
    });
  }

  return {
    keyword,
    page,
    pageSize,
    response,
    roles,
    loading,
    error,
    selectedRoleIds,
    assignedRoleIdSet,
    selectedRoles,
    previewAddNames,
    previewRemoveNames,
    changed,
    setPage,
    updateKeyword,
    updatePageSize,
    toggleRole,
    removeSelectedRole,
    submitRoleChanges,
  };
}
