'use client';

import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { useApiError } from '@/lib/hooks/use-api-error';
import { useEffect, useMemo, useState } from 'react';
import { useAccessSnapshot } from '../../../_components/permission';
import {
  createRole as createRoleApi,
  deleteRole as deleteRoleApi,
  getRolePermissions,
  getRoleTreeNode,
  replaceRolePermissions,
  reorderRoles as reorderRolesApi,
  updateRole as updateRoleApi,
} from '../../../../../services/access/api';
import {
  findRoleById,
  reorderRoleSiblings,
} from '../../../../../services/access/role-tree';
import type {
  DeletePermissionState,
  DeleteRoleState,
  RoleDialogState,
  RoleFormValue,
  RolePermissionResponse,
  RoleTree,
} from '../_types/role-management.types';
import {
  createI18nMessage,
  flattenRoles,
  formatI18nMessage,
  getAddChildBlockReason,
  getRoleDeleteBlockReason,
  getRoleDepth,
  getRoleDialogOpenBlockReason,
  getRoleFormRankBlockReason,
  getRoleManageBlockReason,
  isRoleHasPermissionsError,
  validateRoleForm,
} from '../_utils/role-management-utils';

export function useRoleManagement() {
  const { t } = useI18n();
  const { formatApiError } = useApiError();
  const [roleTree, setRoleTree] = useState<RoleTree>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>();
  const [roleLoading, setRoleLoading] = useState(true);
  const [roleError, setRoleError] = useState<string>();
  const [permissionResponse, setPermissionResponse] =
    useState<RolePermissionResponse>();
  const [permissionLoading, setPermissionLoading] = useState(false);
  const [permissionError, setPermissionError] = useState<string>();
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<
    Set<string>
  >(new Set());
  const [roleDialog, setRoleDialog] = useState<RoleDialogState>();
  const [deleteRoleState, setDeleteRoleState] = useState<DeleteRoleState>();
  const [deletePermissionState, setDeletePermissionState] =
    useState<DeletePermissionState>();
  const [addPermissionOpen, setAddPermissionOpen] = useState(false);
  const [submittingAction, setSubmittingAction] = useState<string>();
  const accessSnapshot = useAccessSnapshot();

  const selectedRole = useMemo(
    () => (selectedRoleId ? findRoleById(roleTree, selectedRoleId) : undefined),
    [roleTree, selectedRoleId],
  );
  const flatRoles = useMemo(() => flattenRoles(roleTree), [roleTree]);
  const permissions = permissionResponse?.permissions ?? [];

  useEffect(() => {
    void loadRoleTree();
  }, []);

  useEffect(() => {
    setSelectedPermissionIds(new Set());
    if (!selectedRoleId) {
      setPermissionResponse(undefined);
      setPermissionError(undefined);
      return;
    }
    void loadPermissions(selectedRoleId);
  }, [selectedRoleId]);

  async function loadRoleTree(options?: {
    preserveSelected?: boolean;
    nextSelectedRoleId?: string;
  }) {
    setRoleLoading(true);
    setRoleError(undefined);

    try {
      const result = await getRoleTreeNode();
      setRoleTree(result);

      if (options?.nextSelectedRoleId) {
        const stillExists = Boolean(
          findRoleById(result, options.nextSelectedRoleId),
        );
        setSelectedRoleId(stillExists ? options.nextSelectedRoleId : undefined);
        if (!stillExists) setPermissionResponse(undefined);
        return;
      }

      if (options?.preserveSelected && selectedRoleId) {
        const stillExists = Boolean(findRoleById(result, selectedRoleId));
        if (!stillExists) {
          setSelectedRoleId(undefined);
          setPermissionResponse(undefined);
        }
      }
    } catch {
      setRoleError(
        t(
          'role.validation.roleTreeLoadFailed',
          undefined,
          'Role tree failed to load.',
        ),
      );
    } finally {
      setRoleLoading(false);
    }
  }

  async function loadPermissions(roleId: string) {
    setPermissionLoading(true);
    setPermissionError(undefined);

    try {
      const result = await getRolePermissions(roleId);
      setPermissionResponse(result);
    } catch {
      setPermissionError(
        t(
          'permission.validation.listLoadFailed',
          undefined,
          'Permission list failed to load.',
        ),
      );
    } finally {
      setPermissionLoading(false);
    }
  }

  async function handleSubmitRole(formValue: RoleFormValue) {
    if (!roleDialog || submittingAction) return;

    const rankValidation = getRoleFormRankBlockReason({
      formValue,
      mode: roleDialog.mode,
      target: roleDialog.target,
      parent: roleDialog.parent,
      snapshot: accessSnapshot,
    });
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }

    const validation = validateRoleForm({
      formValue,
      mode: roleDialog.mode,
      target: roleDialog.target,
      parent: roleDialog.parent,
      flatRoles,
    });
    if (validation) {
      notice.error(formatI18nMessage(t, validation));
      return;
    }

    setSubmittingAction('role-form');
    notice.clear();

    try {
      let nextSelectedRoleId: string | undefined;
      if (roleDialog.mode === 'root') {
        const createdRole = await createRoleApi({
          ...formValue,
          parentId: null,
        });
        nextSelectedRoleId = createdRole.id;
        notice.success(t('role.notice.rootAdded'), { duration: 3 });
      }
      if (roleDialog.mode === 'child' && roleDialog.parent) {
        const createdRole = await createRoleApi({
          ...formValue,
          parentId: roleDialog.parent.id,
        });
        nextSelectedRoleId = createdRole.id;
        notice.success(t('role.notice.childAdded'));
      }
      if (roleDialog.mode === 'edit' && roleDialog.target) {
        const updatedRole = await updateRoleApi(roleDialog.target.id, {
          ...formValue,
          parentId: roleDialog.target.parentId ?? null,
        });
        nextSelectedRoleId = updatedRole.id;
        notice.success(t('role.notice.roleUpdated'));
      }

      setRoleDialog(undefined);
      await loadRoleTree(
        nextSelectedRoleId
          ? { nextSelectedRoleId }
          : { preserveSelected: true },
      );
    } catch (error) {
      notice.error(formatApiError(error, 'role.validation.requestFailed'));
    } finally {
      setSubmittingAction(undefined);
    }
  }

  async function handleConfirmDeleteRole() {
    if (!deleteRoleState || submittingAction) return;

    const validation = getRoleDeleteBlockReason(deleteRoleState.role);
    if (validation) {
      notice.error(formatI18nMessage(t, validation));
      return;
    }

    const rankValidation = getRoleManageBlockReason(
      deleteRoleState.role,
      accessSnapshot,
      'delete',
    );
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }

    setSubmittingAction('delete-role');
    notice.clear();

    try {
      await deleteRoleApi(deleteRoleState.role.id, {
        deleteBoundPermissions: deleteRoleState.deleteBoundPermissions === true,
      });
      if (selectedRoleId === deleteRoleState.role.id) {
        setSelectedRoleId(undefined);
        setPermissionResponse(undefined);
      }
      setDeleteRoleState(undefined);
      notice.success(t('role.notice.roleDeleted'));
      await loadRoleTree({ preserveSelected: true });
    } catch (error) {
      if (
        isRoleHasPermissionsError(error) &&
        !deleteRoleState.deleteBoundPermissions
      ) {
        setDeleteRoleState({
          ...deleteRoleState,
          deleteBoundPermissions: true,
        });
        return;
      }
      notice.error(formatApiError(error, 'role.validation.requestFailed'));
    } finally {
      setSubmittingAction(undefined);
    }
  }

  async function handleReorderRole(activeRoleId: string, overRoleId: string) {
    if (submittingAction) return;

    const reorder = reorderRoleSiblings(roleTree, activeRoleId, overRoleId);
    if (!reorder) {
      notice.error(
        t(
          'role.validation.onlySiblingReorder',
          undefined,
          'Only sibling roles can be reordered.',
        ),
      );
      return;
    }

    const previousRoleTree = roleTree;
    setRoleTree(reorder.tree);
    setSubmittingAction('role-reorder');
    notice.clear();

    try {
      await reorderRolesApi({
        parentId: reorder.parentId,
        roleIds: reorder.roleIds,
      });
      notice.success(t('role.notice.roleOrderUpdated'), {
        duration: 3,
      });
      await loadRoleTree({ preserveSelected: true });
    } catch (error) {
      setRoleTree(previousRoleTree);
      notice.error(formatApiError(error, 'role.validation.requestFailed'));
    } finally {
      setSubmittingAction(undefined);
    }
  }

  async function handleConfirmDeletePermission() {
    if (!deletePermissionState || !selectedRole || submittingAction) return;

    const rows =
      deletePermissionState.mode === 'single'
        ? [deletePermissionState.permission]
        : deletePermissionState.permissions;

    if (rows.length === 0 || rows.some((row) => !row.id)) {
      notice.error(
        t(
          'permission.validation.identityInvalid',
          undefined,
          'Permission identity is invalid.',
        ),
      );
      return;
    }

    const rankValidation = getRoleManageBlockReason(
      selectedRole,
      accessSnapshot,
      'delete the permissions of',
    );
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }

    setSubmittingAction('delete-permission');
    notice.clear();

    try {
      const removeIdSet = new Set(rows.map((row) => row.id));
      const nextPermissionIds = permissions
        .filter((permission) => !removeIdSet.has(permission.id))
        .map((permission) => permission.id);
      const result = await replaceRolePermissions(selectedRole.id, {
        permissionIds: nextPermissionIds,
      });
      setPermissionResponse(result);
      setSelectedPermissionIds(new Set());
      setDeletePermissionState(undefined);
      notice.success(
        rows.length > 1
          ? t('permission.notice.permissionsRemoved')
          : t('permission.notice.permissionRemoved'),
      );
    } catch (error) {
      notice.error(formatApiError(error, 'role.validation.requestFailed'));
    } finally {
      setSubmittingAction(undefined);
    }
  }

  function handleOpenAddPermission() {
    if (!selectedRole) {
      notice.error(
        t(
          'permission.validation.selectRoleBeforeAdding',
          undefined,
          'Select a role before adding permissions.',
        ),
      );
      return;
    }

    const rankValidation = getRoleManageBlockReason(
      selectedRole,
      accessSnapshot,
      'add permissions to',
    );
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }
    setAddPermissionOpen(true);
  }

  async function handleSavePermissions(permissionIds: string[]) {
    if (!selectedRole || submittingAction) {
      notice.error(
        t(
          'permission.validation.selectRoleBeforeAdding',
          undefined,
          'Select a role before adding permissions.',
        ),
      );
      return;
    }

    const rankValidation = getRoleManageBlockReason(
      selectedRole,
      accessSnapshot,
      'add permissions to',
    );
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }

    setSubmittingAction('add-permission');
    notice.clear();

    try {
      const result = await replaceRolePermissions(selectedRole.id, {
        permissionIds,
      });
      setPermissionResponse(result);
      setSelectedPermissionIds(new Set());
      setAddPermissionOpen(false);
      notice.success(t('permission.notice.rolePermissionsUpdated'), {
        duration: 3,
      });
    } catch (error) {
      notice.error(formatApiError(error, 'role.validation.requestFailed'));
    } finally {
      setSubmittingAction(undefined);
    }
  }

  function openRoleDialog(dialog: Exclude<RoleDialogState, undefined>) {
    const rankValidation = getRoleDialogOpenBlockReason(dialog, accessSnapshot);
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }
    setRoleDialog(dialog);
  }

  function openDeleteRoleDialog() {
    if (!selectedRole) return;
    const rankValidation = getRoleManageBlockReason(
      selectedRole,
      accessSnapshot,
      'delete',
    );
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }

    setDeleteRoleState({
      role: selectedRole,
      permissionCount:
        selectedRole.id === permissionResponse?.roleId
          ? permissions.length
          : undefined,
      deleteBoundPermissions:
        selectedRole.id === permissionResponse?.roleId &&
        permissions.length > 0,
    });
  }

  function openBatchDeletePermissionDialog() {
    const rows = permissions.filter((permission) =>
      selectedPermissionIds.has(permission.id),
    );
    if (rows.length === 0) {
      notice.error(
        t(
          'permission.validation.selectPermissionBeforeBatchDelete',
          undefined,
          'Select at least one permission before batch delete.',
        ),
      );
      return;
    }
    if (!selectedRole) {
      notice.error(
        t(
          'permission.validation.selectRoleBeforeBatchDelete',
          undefined,
          'Select a role before batch delete.',
        ),
      );
      return;
    }
    const rankValidation = getRoleManageBlockReason(
      selectedRole,
      accessSnapshot,
      'delete the permissions of',
    );
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }
    setDeletePermissionState({ mode: 'batch', permissions: rows });
  }

  function openDeletePermissionDialog(
    permission: (typeof permissions)[number],
  ) {
    if (!selectedRole) {
      notice.error(
        t(
          'permission.validation.selectRoleBeforeDeleting',
          undefined,
          'Select a role before deleting permissions.',
        ),
      );
      return;
    }
    const rankValidation = getRoleManageBlockReason(
      selectedRole,
      accessSnapshot,
      'delete the permissions of',
    );
    if (rankValidation) {
      notice.error(formatI18nMessage(t, rankValidation), { duration: 3 });
      return;
    }
    setDeletePermissionState({ mode: 'single', permission });
  }

  const roleDeleteBlockReason = selectedRole
    ? formatI18nMessage(t, getRoleDeleteBlockReason(selectedRole))
    : formatI18nMessage(
        t,
        createI18nMessage(
          'role.validation.selectRoleFirst',
          'Select a role first.',
        ),
      );
  const addChildBlockReason = selectedRole
    ? formatI18nMessage(
        t,
        getAddChildBlockReason(
          selectedRole,
          getRoleDepth(roleTree, selectedRole.id),
        ),
      )
    : formatI18nMessage(
        t,
        createI18nMessage(
          'role.validation.selectRoleFirst',
          'Select a role first.',
        ),
      );

  return {
    roleTree,
    selectedRoleId,
    selectedRole,
    flatRoles,
    roleLoading,
    roleError,
    permissionLoading,
    permissionError,
    permissions,
    selectedPermissionIds,
    roleDialog,
    deleteRoleState,
    deletePermissionState,
    addPermissionOpen,
    submittingAction,
    roleDeleteBlockReason,
    addChildBlockReason,
    setSelectedRoleId,
    setSelectedPermissionIds,
    setRoleDialog,
    setDeleteRoleState,
    setDeletePermissionState,
    setAddPermissionOpen,
    loadRoleTree,
    loadPermissions,
    handleSubmitRole,
    handleConfirmDeleteRole,
    handleReorderRole,
    handleConfirmDeletePermission,
    handleOpenAddPermission,
    handleSavePermissions,
    openRoleDialog,
    openDeleteRoleDialog,
    openBatchDeletePermissionDialog,
    openDeletePermissionDialog,
  };
}
