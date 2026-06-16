import {
  ROLE_RANK_MAX,
  ROLE_RANK_MIN,
} from '@saas-forge/contracts/access/role';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import type {
  RoleDialogState,
  RoleFormMode,
  RoleFormValue,
  RoleNode,
  RoleTree,
} from '../_types/role-management.types';

export type I18nMessage = {
  key: string;
  defaultMessage: string;
  params?: Record<string, unknown>;
};

type Translate = (
  key: string,
  params?: Record<string, unknown>,
  fallback?: string,
) => string;

export function createI18nMessage(
  key: string,
  defaultMessage: string,
  params?: Record<string, unknown>,
): I18nMessage {
  return params ? { key, defaultMessage, params } : { key, defaultMessage };
}

export function formatI18nMessage(
  t: Translate,
  value?: I18nMessage | undefined,
) {
  return value ? t(value.key, value.params, value.defaultMessage) : '';
}

export function validateRoleForm({
  formValue,
  mode,
  target,
  parent,
  flatRoles,
}: {
  formValue: RoleFormValue;
  mode: RoleFormMode;
  target?: RoleNode | undefined;
  parent?: RoleNode | undefined;
  flatRoles: RoleNode[];
}) {
  const name = formValue.name.trim();
  const code = formValue.code.trim();
  const rank = formValue.rank;

  if (!name) {
    return createI18nMessage(
      'role.validation.nameRequired',
      'Role name is required.',
    );
  }
  if (!code) {
    return createI18nMessage(
      'role.validation.codeRequired',
      'Role code is required.',
    );
  }
  if (!Number.isFinite(rank)) {
    return createI18nMessage(
      'role.validation.rankNumber',
      'Rank must be a valid number.',
    );
  }
  if (!Number.isInteger(rank)) {
    return createI18nMessage(
      'role.validation.rankInteger',
      'Rank must be an integer.',
    );
  }
  if (rank < ROLE_RANK_MIN || rank > ROLE_RANK_MAX) {
    return createI18nMessage(
      'role.validation.rankRange',
      `Rank must be between ${ROLE_RANK_MIN} and ${ROLE_RANK_MAX}.`,
      { min: ROLE_RANK_MIN, max: ROLE_RANK_MAX },
    );
  }
  if (mode === 'edit' && target?.isSystem) {
    return createI18nMessage(
      'role.messages.systemRolesCannotBeEdited',
      'System roles cannot be edited.',
    );
  }
  if (mode === 'child' && parent) {
    const blockReason = getAddChildBlockReason(
      parent,
      getRoleDepthFromFlat(flatRoles, parent.id),
    );
    if (blockReason) return blockReason;
  }
  if (target && target.parentId === target.id) {
    return createI18nMessage(
      'role.validation.selfParent',
      'A role cannot become its own parent.',
    );
  }
  if (
    target &&
    wouldCreateCircularRelationship(flatRoles, target.id, target.parentId)
  ) {
    return createI18nMessage(
      'role.validation.circular',
      'Circular role relationships are not allowed.',
    );
  }

  const duplicate = flatRoles.find(
    (role) =>
      role.code.trim().toLowerCase() === code.toLowerCase() &&
      role.id !== target?.id,
  );

  return duplicate
    ? createI18nMessage(
        'role.validation.duplicateCode',
        'Role code already exists in the current page data.',
      )
    : undefined;
}

export function getRoleDeleteBlockReason(role: RoleNode) {
  if (role.isSystem) {
    return createI18nMessage(
      'role.validation.systemCannotDelete',
      'System roles cannot be deleted.',
    );
  }
  if (role.children?.length) {
    return createI18nMessage(
      'role.validation.onlyLeafDelete',
      'Only leaf roles can be deleted.',
    );
  }
  return undefined;
}

export function getAddChildBlockReason(_role: RoleNode, depth: number) {
  if (depth >= 6) {
    return createI18nMessage(
      'role.validation.maxDepth',
      'Role tree depth cannot exceed 6 levels.',
      { depth: 6 },
    );
  }
  return undefined;
}

export function getRoleDialogOpenBlockReason(
  dialog: Exclude<RoleDialogState, undefined>,
  snapshot: UserAccessSnapshotResponseDto | undefined,
) {
  if (dialog.mode === 'child' && dialog.parent) {
    return getRoleManageBlockReason(
      dialog.parent,
      snapshot,
      'create child roles under',
    );
  }

  if (dialog.mode === 'edit' && dialog.target) {
    return getRoleManageBlockReason(dialog.target, snapshot, 'edit');
  }

  return undefined;
}

export function getRoleFormRankBlockReason({
  formValue,
  mode,
  target,
  parent,
  snapshot,
}: {
  formValue: RoleFormValue;
  mode: RoleFormMode;
  target?: RoleNode | undefined;
  parent?: RoleNode | undefined;
  snapshot?: UserAccessSnapshotResponseDto | undefined;
}) {
  if (!snapshot) {
    return createI18nMessage(
      'role.validation.snapshotUnavailable',
      'Permission snapshot is unavailable.',
    );
  }

  if (mode === 'child' && parent) {
    const parentValidation = getRoleManageBlockReason(
      parent,
      snapshot,
      'create child roles under',
    );
    if (parentValidation) return parentValidation;
  }

  if (mode === 'edit' && target) {
    const targetValidation = getRoleManageBlockReason(target, snapshot, 'edit');
    if (targetValidation) return targetValidation;
  }

  if (
    Number.isFinite(formValue.rank) &&
    formValue.rank > snapshot.maxRoleRank
  ) {
    const action = mode === 'edit' ? 'set' : 'create';
    return createI18nMessage(
      'role.validation.rankLimit',
      `You can only ${action} roles with rank ${snapshot.maxRoleRank} or lower.`,
      { action, rank: snapshot.maxRoleRank },
    );
  }

  return undefined;
}

export function getRoleManageBlockReason(
  role: RoleNode,
  snapshot: UserAccessSnapshotResponseDto | undefined,
  action: string,
) {
  if (!snapshot) {
    return createI18nMessage(
      'role.validation.snapshotUnavailable',
      'Permission snapshot is unavailable.',
    );
  }
  if (snapshot.maxRoleRank < role.rank) {
    return createI18nMessage(
      'role.validation.noPermissionToManage',
      `You have no permission to ${action} ${role.name}.`,
      { action, name: role.name },
    );
  }
  return undefined;
}

export function flattenRoles(roles: RoleTree): RoleNode[] {
  return roles.flatMap((role) => [role, ...flattenRoles(role.children ?? [])]);
}

export function getRoleDepth(
  roles: RoleTree,
  roleId: string,
  depth = 1,
): number {
  for (const role of roles) {
    if (role.id === roleId) return depth;
    const childDepth = role.children
      ? getRoleDepth(role.children, roleId, depth + 1)
      : 0;
    if (childDepth) return childDepth;
  }
  return 1;
}

export function getRoleDepthFromFlat(flatRoles: RoleNode[], roleId: string) {
  let depth = 1;
  let current = flatRoles.find((role) => role.id === roleId);

  while (current?.parentId) {
    depth += 1;
    current = flatRoles.find((role) => role.id === current?.parentId);
  }

  return depth;
}

export function wouldCreateCircularRelationship(
  flatRoles: RoleNode[],
  roleId: string,
  parentId?: string,
) {
  let currentParentId = parentId;
  while (currentParentId) {
    if (currentParentId === roleId) return true;
    currentParentId = flatRoles.find(
      (role) => role.id === currentParentId,
    )?.parentId;
  }
  return false;
}

export function clampRoleRank(rank: number) {
  return Math.min(Math.max(rank, ROLE_RANK_MIN), ROLE_RANK_MAX);
}

export function isRoleHasPermissionsError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ROLE_013'
  );
}
