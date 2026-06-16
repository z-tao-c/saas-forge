'use client';

import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { useCallback, useState } from 'react';
import { useAccessSnapshot } from '../../_components/permission';
import { AssignRoleDialog } from './_components/assign-role-dialog';
import { RoleChangeConfirmDialog } from './_components/role-change-confirm-dialog';
import { UserBatchActions } from './_components/user-batch-actions';
import { UserDetailPanel } from './_components/user-detail-panel';
import { UserFilterBar } from './_components/user-filter-bar';
import { UserManagementLayout } from './_components/user-management-layout';
import { UserStatusActionDialog } from './_components/user-status-action-dialog';
import { UserTable } from './_components/user-table';
import { useUserManagementList } from './_hooks/use-user-management-list';
import { useUserRoleAccess } from './_hooks/use-user-role-access';
import { useUserRoleActions } from './_hooks/use-user-role-actions';
import { useUserStatusActions } from './_hooks/use-user-status-actions';
import type { UserStatusDialogState } from './_types/user-management.types';
import {
  getUserMutationBlockReason,
  toUserRoleDto,
} from './_utils/user-role';

export default function UserManagementPage() {
  const { t } = useI18n();
  const list = useUserManagementList();
  const {
    access,
    accessLoading,
    groupedPermissions,
    setAccess,
    loadUserAccess,
  } = useUserRoleAccess(list.selectedUserId);
  const accessSnapshot = useAccessSnapshot();
  const getAccessSnapshot = useCallback(() => accessSnapshot, [accessSnapshot]);
  const [statusDialog, setStatusDialog] = useState<UserStatusDialogState>();
  const roleActions = useUserRoleActions({
    selectedUser: list.selectedUser,
    access,
    roleId: list.roleId,
    getAccessSnapshot,
    setAccess,
    setUsersResponse: list.setUsersResponse,
    loadUsers: list.loadUsers,
  });
  const statusActions = useUserStatusActions({
    selectedUsers: list.selectedUsers,
    selectedUserIds: list.selectedUserIds,
    selectedUserId: list.selectedUserId,
    status: list.status,
    getAccessSnapshot,
    setUsersResponse: list.setUsersResponse,
    setSelectedUserIds: list.setSelectedUserIds,
    loadUsers: list.loadUsers,
    loadUserAccess,
  });

  function openAssignDialog() {
    if (!list.selectedUser) {
      notice.error(t('user.validation.selectUserFirst'));
      return;
    }

    const rankBlockReason = getUserMutationBlockReason(
      access?.maxRoleRank ?? list.selectedUser.maxRoleRank,
      accessSnapshot?.maxRoleRank,
    );
    if (rankBlockReason) {
      notice.error(t(`user.validation.${rankBlockReason}`), { duration: 4 });
      return;
    }

    roleActions.setAssignOpen(true);
  }

  function openAssignDialogForUser(user: NonNullable<typeof list.selectedUser>) {
    const rankBlockReason = getUserMutationBlockReason(
      user.maxRoleRank,
      accessSnapshot?.maxRoleRank,
    );
    if (rankBlockReason) {
      notice.error(t(`user.validation.${rankBlockReason}`), { duration: 4 });
      return;
    }

    list.setSelectedUserId(user.id);
    setAccess(undefined);
    roleActions.setAssignOpen(true);
  }

  return (
    <UserManagementLayout
      filterBar={
        <UserFilterBar
          keyword={list.keyword}
          status={list.status}
          roleId={list.roleId}
          roleOptions={list.roleOptions}
          rolesLoading={list.rolesLoading}
          onKeywordChange={list.updateKeyword}
          onStatusChange={list.updateStatus}
          onRoleChange={list.updateRole}
          onReset={list.resetFilters}
        />
      }
      batchActions={
        <UserBatchActions
          selectedUsers={list.selectedUsers}
          batchMenuOpen={statusActions.batchMenuOpen}
          batchSubmitting={statusActions.batchSubmitting}
          usersLoading={list.usersLoading}
          onBatchMenuOpenChange={statusActions.setBatchMenuOpen}
          onStatusDialogChange={setStatusDialog}
          onRefresh={() => void list.loadUsers()}
        />
      }
      table={
        <UserTable
          users={list.users}
          total={list.total}
          error={list.error}
          loading={list.usersLoading}
          page={list.page}
          pageSize={list.pageSize}
          selectedUser={list.selectedUser}
          selectedUserIds={list.selectedUserIds}
          allPageSelected={list.allPageSelected}
          somePageSelected={list.somePageSelected}
          batchSubmitting={statusActions.batchSubmitting}
          statusSubmittingUserId={statusActions.statusSubmittingUserId}
          onPageChange={list.setPage}
          onPageSizeChange={list.updatePageSize}
          onRowClick={list.setSelectedUserId}
          onToggleUserSelected={list.toggleUserSelected}
          onTogglePageSelected={list.togglePageSelected}
          onAssign={openAssignDialogForUser}
          onStatusDialogChange={setStatusDialog}
        />
      }
      detailPanel={
        <UserDetailPanel
          user={list.selectedUser}
          access={access}
          groupedPermissions={groupedPermissions}
          loading={accessLoading}
          onAssign={openAssignDialog}
        />
      }
      dialogs={
        <>
          {roleActions.assignOpen && list.selectedUser ? (
            <AssignRoleDialog
              user={list.selectedUser}
              assignedRoles={
                access?.roles ?? list.selectedUser.roles.map(toUserRoleDto)
              }
              callerMaxRoleRank={accessSnapshot?.maxRoleRank}
              targetMaxRoleRank={
                access?.maxRoleRank ?? list.selectedUser.maxRoleRank
              }
              pending={roleActions.submitting}
              onClose={() => roleActions.setAssignOpen(false)}
              onSubmit={roleActions.confirmUserRoleChanges}
            />
          ) : null}

          {roleActions.confirmation ? (
            <RoleChangeConfirmDialog
              confirmation={roleActions.confirmation}
              pending={roleActions.submitting}
              onClose={() => roleActions.setConfirmation(undefined)}
            />
          ) : null}

          {statusDialog ? (
            <UserStatusActionDialog
              action={statusDialog.action}
              subject={
                statusDialog.scope === 'single'
                  ? statusDialog.user.name
                  : `Selected ${statusDialog.users.length} users`
              }
              pending={
                statusDialog.scope === 'single'
                  ? statusActions.statusSubmittingUserId ===
                    statusDialog.user.id
                  : statusActions.batchSubmitting
              }
              onClose={() => setStatusDialog(undefined)}
              onSubmit={(reason, lockedUntil) => {
                const currentDialog = statusDialog;
                setStatusDialog(undefined);
                if (currentDialog.scope === 'single') {
                  void statusActions.changeUserStatus(
                    currentDialog.user,
                    currentDialog.action,
                    reason,
                    lockedUntil,
                  );
                } else {
                  void statusActions.changeSelectedUsersStatus(
                    currentDialog.action,
                    reason,
                    lockedUntil,
                  );
                }
              }}
            />
          ) : null}
        </>
      }
    />
  );
}
