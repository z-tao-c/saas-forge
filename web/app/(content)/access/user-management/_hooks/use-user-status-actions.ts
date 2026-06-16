'use client';

import type { UserListItemDto } from '@saas-forge/contracts/access/user';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { useApiError } from '@/lib/hooks/use-api-error';
import { useState, type Dispatch, type SetStateAction } from 'react';
import {
  batchUpdateUserStatus,
  getUsers,
  updateUserStatus,
} from '../../../../../services/access/api';
import type {
  UserStatusAction,
  UserStatusFilter,
} from '../_types/user-management.types';
import { getUserMutationBlockReason } from '../_utils/user-role';
import {
  getUserStatusActionSuccessKey,
  isUnavailableStatusAction,
} from '../_utils/user-status';

type UsersResponse = Awaited<ReturnType<typeof getUsers>>;

export function useUserStatusActions({
  selectedUsers,
  selectedUserIds,
  selectedUserId,
  status,
  getAccessSnapshot,
  setUsersResponse,
  setSelectedUserIds,
  loadUsers,
  loadUserAccess,
}: {
  selectedUsers: UserListItemDto[];
  selectedUserIds: Set<string>;
  selectedUserId?: string | undefined;
  status: UserStatusFilter;
  getAccessSnapshot: () => UserAccessSnapshotResponseDto | undefined;
  setUsersResponse: Dispatch<SetStateAction<UsersResponse | undefined>>;
  setSelectedUserIds: Dispatch<SetStateAction<Set<string>>>;
  loadUsers: () => Promise<void>;
  loadUserAccess: (userId: string) => Promise<void>;
}) {
  const { t } = useI18n();
  const { formatApiError } = useApiError();
  const [batchMenuOpen, setBatchMenuOpen] = useState(false);
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [statusSubmittingUserId, setStatusSubmittingUserId] =
    useState<string>();

  async function changeUserStatus(
    targetUser: UserListItemDto,
    action: UserStatusAction,
    reason: string,
    lockedUntil?: string | undefined,
  ) {
    if (statusSubmittingUserId) {
      return;
    }

    const rankBlockReason = getUserMutationBlockReason(
      targetUser.maxRoleRank,
      getAccessSnapshot()?.maxRoleRank,
    );
    if (rankBlockReason) {
      notice.error(t(`user.validation.${rankBlockReason}`), { duration: 4 });
      return;
    }

    setStatusSubmittingUserId(targetUser.id);
    notice.clear();

    try {
      const updatedUser = await updateUserStatus(targetUser.id, {
        action,
        reason,
        ...(lockedUntil ? { lockedUntil } : {}),
      });
      const resultUser = updatedUser.user;
      setUsersResponse((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === resultUser.id ? resultUser : item,
              ),
            }
          : current,
      );
      notice.success(
        updatedUser.changed
          ? t(getUserStatusActionSuccessKey(action))
          : t('user.notice.statusUnchanged'),
        { duration: 3 },
      );
      if (status && status !== resultUser.status) {
        void loadUsers();
      }
    } catch (currentError) {
      notice.error(formatApiError(currentError));
    } finally {
      setStatusSubmittingUserId(undefined);
    }
  }

  async function changeSelectedUsersStatus(
    action: UserStatusAction,
    reason: string,
    lockedUntil?: string | undefined,
  ) {
    if (batchSubmitting) {
      return;
    }

    if (!selectedUsers.length) {
      notice.error(t('user.validation.selectUsersFirst'));
      return;
    }

    const userAccessSnapshot = getAccessSnapshot();
    if (isUnavailableStatusAction(action)) {
      const currentUserSelected = selectedUsers.some(
        (item) => item.id === userAccessSnapshot?.userId,
      );
      if (currentUserSelected) {
        notice.error(t('user.validation.cannotOperateSelf'), {
          duration: 4,
        });
        return;
      }

      const rankBlockedUser = selectedUsers.find((item) =>
        getUserMutationBlockReason(
          item.maxRoleRank,
          userAccessSnapshot?.maxRoleRank,
        ),
      );
      if (rankBlockedUser) {
        notice.error(
          t('user.validation.cannotOperateHigherRankUser', {
            name: rankBlockedUser.name,
          }),
          { duration: 4 },
        );
        return;
      }
    }

    if (
      action === 'lock' &&
      selectedUsers.some((item) => item.status === 'disabled')
    ) {
      notice.error(t('user.validation.disabledUsersCannotBeLocked'), {
        duration: 4,
      });
      return;
    }

    setBatchSubmitting(true);
    setBatchMenuOpen(false);
    notice.clear();

    try {
      const updatedUsers = await batchUpdateUserStatus({
        userIds: [...selectedUserIds],
        action,
        reason,
        ...(lockedUntil ? { lockedUntil } : {}),
      });
      const updatedUserMap = new Map(
        updatedUsers.users.map((item) => [item.id, item]),
      );
      setUsersResponse((current) =>
        current
          ? {
              ...current,
              items: current.items.map(
                (item) => updatedUserMap.get(item.id) ?? item,
              ),
            }
          : current,
      );
      setSelectedUserIds((current) => {
        const next = new Set(current);
        updatedUsers.users.forEach((item) => next.delete(item.id));
        return next;
      });
      notice.success(
        t('user.notice.batchChanged', { count: updatedUsers.changedCount }),
        { duration: 3 },
      );
      if (status && updatedUsers.users.some((item) => item.status !== status)) {
        void loadUsers();
      }
      if (selectedUserId && updatedUserMap.has(selectedUserId)) {
        void loadUserAccess(selectedUserId);
      }
    } catch (currentError) {
      notice.error(formatApiError(currentError));
    } finally {
      setBatchSubmitting(false);
    }
  }

  return {
    batchMenuOpen,
    batchSubmitting,
    statusSubmittingUserId,
    setBatchMenuOpen,
    changeUserStatus,
    changeSelectedUsersStatus,
  };
}
