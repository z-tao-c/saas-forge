'use client';

import { SYSTEM_ROLE_IDS } from '@saas-forge/contracts/access';
import type {
  UserListItemDto,
  UserRoleAccessDto,
} from '@saas-forge/contracts/access/user';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { useApiError } from '@/lib/hooks/use-api-error';
import { useState, type Dispatch, type SetStateAction } from 'react';
import {
  getSuperAdminRemovalCheck,
  getUsers,
  replaceUserRoles,
} from '../../../../../services/access/api';
import type {
  ConfirmationState,
  RoleChangeSummary,
} from '../_types/user-management.types';
import { getUserMutationBlockReason } from '../_utils/user-role';

type UsersResponse = Awaited<ReturnType<typeof getUsers>>;

export function useUserRoleActions({
  selectedUser,
  access,
  roleId,
  getAccessSnapshot,
  setAccess,
  setUsersResponse,
  loadUsers,
}: {
  selectedUser?: UserListItemDto | undefined;
  access?: UserRoleAccessDto | undefined;
  roleId: string;
  getAccessSnapshot: () => UserAccessSnapshotResponseDto | undefined;
  setAccess: Dispatch<SetStateAction<UserRoleAccessDto | undefined>>;
  setUsersResponse: Dispatch<SetStateAction<UsersResponse | undefined>>;
  loadUsers: () => Promise<void>;
}) {
  const { t } = useI18n();
  const { formatApiError } = useApiError();
  const [assignOpen, setAssignOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationState>();

  async function confirmUserRoleChanges(
    roleIds: string[],
    changes: RoleChangeSummary,
  ) {
    if (!selectedUser) {
      return;
    }

    const removesSuperAdmin =
      access?.roles.some(
        (role) => role.roleId === SYSTEM_ROLE_IDS.SUPER_ADMIN,
      ) === true && !roleIds.includes(SYSTEM_ROLE_IDS.SUPER_ADMIN);

    if (!(await canRemoveSuperAdminRole(removesSuperAdmin))) {
      return;
    }

    const hasChanges =
      changes.addNames.length > 0 || changes.removeNames.length > 0;
    if (!hasChanges) {
      void saveUserRoles(roleIds);
      return;
    }

    setConfirmation({
      title: changes.highRankRemoveNames.length
        ? t('role.changeConfirm.confirmHighRankRemoval')
        : t('role.changeConfirm.confirmRoleChanges'),
      description: changes.highRankRemoveNames.length
        ? t('role.changeConfirm.highRankRemovalDescription')
        : t('role.changeConfirm.roleChangesDescription'),
      confirmLabel: t('role.changeConfirm.confirmSave'),
      intent: changes.highRankRemoveNames.length ? 'danger' : 'default',
      changes,
      onConfirm: () => {
        setConfirmation(undefined);
        void saveUserRoles(roleIds);
      },
    });
  }

  async function canRemoveSuperAdminRole(removesSuperAdmin: boolean) {
    if (!removesSuperAdmin || !selectedUser) {
      return true;
    }

    try {
      const result = await getSuperAdminRemovalCheck(selectedUser.id);
      if (!result.canRemove) {
        notice.error(t('user.validation.lastSuperAdminRoleRemovalBlocked'), {
          duration: 5,
        });
        return false;
      }
      return true;
    } catch (currentError) {
      notice.error(formatApiError(currentError));
      return false;
    }
  }

  async function saveUserRoles(roleIds: string[]) {
    if (!selectedUser || submitting) {
      return;
    }

    const rankBlockReason = getUserMutationBlockReason(
      access?.maxRoleRank ?? selectedUser.maxRoleRank,
      getAccessSnapshot()?.maxRoleRank,
    );
    if (rankBlockReason) {
      notice.error(t(`user.validation.${rankBlockReason}`), { duration: 4 });
      return;
    }

    setSubmitting(true);
    notice.clear();

    try {
      const result = await replaceUserRoles(selectedUser.id, {
        roleIds,
      });
      setAccess(result);
      setAssignOpen(false);
      setUsersResponse((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === selectedUser.id
                  ? {
                      ...item,
                      roles: result.roles.map((role) => ({
                        id: role.roleId,
                        name: role.name,
                        code: role.code,
                        rank: role.rank,
                        type: role.type,
                        isSystem: role.isSystem,
                      })),
                      maxRoleRank: result.maxRoleRank,
                    }
                  : item,
              ),
            }
          : current,
      );
      notice.success(t('user.notice.rolesUpdated'), { duration: 3 });
      if (roleId) {
        void loadUsers();
      }
    } catch (currentError) {
      notice.error(formatApiError(currentError));
    } finally {
      setSubmitting(false);
    }
  }

  return {
    assignOpen,
    submitting,
    confirmation,
    setAssignOpen,
    setConfirmation,
    confirmUserRoleChanges,
  };
}
