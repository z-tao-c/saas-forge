'use client';

import { useI18n } from '@/i18n';
import { PermissionAssignmentDialog } from './_components/permission-assignment-dialog';
import { PermissionPanel } from './_components/permission-panel';
import { ConfirmDialog } from './_components/role-management-shared';
import { RoleFormDialog } from './_components/role-form-dialog';
import { RoleTreePanel } from './_components/role-tree-panel';
import { useRoleManagement } from './_hooks/use-role-management';
import { getPermissionName } from '../_utils/permission-i18n';

export default function RoleManagementPage() {
  const { t } = useI18n();
  const roleManagement = useRoleManagement();

  return (
    <section className="grid h-[calc(100dvh-8.5rem)] min-h-0 gap-4 overflow-hidden">
      <div className="grid min-h-0 grid-cols-[390px_minmax(0,1fr)] gap-4 overflow-hidden max-[1180px]:grid-cols-[360px_minmax(0,1fr)] max-[1024px]:grid-cols-1">
        <RoleTreePanel
          addChildBlockReason={roleManagement.addChildBlockReason}
          deleteBlockReason={roleManagement.roleDeleteBlockReason}
          error={roleManagement.roleError}
          loading={roleManagement.roleLoading}
          roles={roleManagement.roleTree}
          selectedRoleId={roleManagement.selectedRoleId}
          submitting={Boolean(roleManagement.submittingAction)}
          onAddChild={() =>
            roleManagement.selectedRole &&
            roleManagement.openRoleDialog({
              mode: 'child',
              parent: roleManagement.selectedRole,
            })
          }
          onAddRoot={() => roleManagement.openRoleDialog({ mode: 'root' })}
          onDelete={roleManagement.openDeleteRoleDialog}
          onEdit={() =>
            roleManagement.selectedRole &&
            roleManagement.openRoleDialog({
              mode: 'edit',
              target: roleManagement.selectedRole,
            })
          }
          onReorder={roleManagement.handleReorderRole}
          onRetry={() =>
            roleManagement.loadRoleTree({ preserveSelected: true })
          }
          onSelect={roleManagement.setSelectedRoleId}
        />

        <PermissionPanel
          error={roleManagement.permissionError}
          loading={roleManagement.permissionLoading}
          permissions={roleManagement.permissions}
          selectedPermissionIds={roleManagement.selectedPermissionIds}
          selectedRole={roleManagement.selectedRole}
          submitting={Boolean(roleManagement.submittingAction)}
          onAddPermission={roleManagement.handleOpenAddPermission}
          onBatchDelete={roleManagement.openBatchDeletePermissionDialog}
          onDeletePermission={roleManagement.openDeletePermissionDialog}
          onRetry={() =>
            roleManagement.selectedRole &&
            roleManagement.loadPermissions(roleManagement.selectedRole.id)
          }
          onSelectionChange={roleManagement.setSelectedPermissionIds}
        />
      </div>

      {roleManagement.roleDialog ? (
        <RoleFormDialog
          dialog={roleManagement.roleDialog}
          flatRoles={roleManagement.flatRoles}
          submitting={roleManagement.submittingAction === 'role-form'}
          onClose={() => roleManagement.setRoleDialog(undefined)}
          onSubmit={roleManagement.handleSubmitRole}
        />
      ) : null}

      {roleManagement.deleteRoleState ? (
        <ConfirmDialog
          confirmLabel={t('role.actions.deleteRole')}
          danger
          message={
            roleManagement.deleteRoleState.deleteBoundPermissions
              ? t('role.confirm.deleteRoleWithPermissions', {
                  count:
                    roleManagement.deleteRoleState.permissionCount ??
                    t('common.value.oneOrMore'),
                })
              : t('role.confirm.deleteRoleMessage')
          }
          pending={roleManagement.submittingAction === 'delete-role'}
          title={t('role.confirm.deleteRoleTitle', {
            name: roleManagement.deleteRoleState.role.name,
          })}
          onCancel={() => roleManagement.setDeleteRoleState(undefined)}
          onConfirm={roleManagement.handleConfirmDeleteRole}
        />
      ) : null}

      {roleManagement.deletePermissionState ? (
        <ConfirmDialog
          confirmLabel={
            roleManagement.deletePermissionState.mode === 'batch'
              ? t('permission.actions.deleteSelected')
              : t('permission.actions.deletePermission')
          }
          danger
          message={
            roleManagement.deletePermissionState.mode === 'batch'
              ? t('permission.confirm.deleteSelectedMessage', {
                  count:
                    roleManagement.deletePermissionState.permissions.length,
                })
              : t('permission.confirm.deleteMessage', {
                  name: getPermissionName(
                    t,
                    roleManagement.deletePermissionState.permission,
                  ),
                })
          }
          pending={roleManagement.submittingAction === 'delete-permission'}
          title={t('permission.confirm.deleteTitle')}
          onCancel={() => roleManagement.setDeletePermissionState(undefined)}
          onConfirm={roleManagement.handleConfirmDeletePermission}
        />
      ) : null}

      {roleManagement.addPermissionOpen ? (
        <PermissionAssignmentDialog
          initialPermissions={roleManagement.permissions}
          pending={roleManagement.submittingAction === 'add-permission'}
          role={roleManagement.selectedRole}
          onClose={() => roleManagement.setAddPermissionOpen(false)}
          onSubmit={roleManagement.handleSavePermissions}
        />
      ) : null}
    </section>
  );
}
