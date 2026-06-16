import type { RoleTreeNodeDto } from '@saas-forge/contracts/access/role';

export type RoleTree = RoleTreeNodeDto[];

export type RoleSiblingReorder = {
  parentId: string | null;
  roleIds: string[];
  tree: RoleTree;
};

export function reorderRoleSiblings(
  roles: RoleTree,
  activeRoleId: string,
  overRoleId: string,
): RoleSiblingReorder | null {
  if (activeRoleId === overRoleId) {
    return null;
  }

  const activeParentId = findRoleParentId(roles, activeRoleId);
  const overParentId = findRoleParentId(roles, overRoleId);

  if (activeParentId === undefined || overParentId === undefined) {
    return null;
  }

  if (activeParentId !== overParentId) {
    return null;
  }

  const siblings = getRoleSiblings(roles, activeParentId);
  const fromIndex = siblings.findIndex((role) => role.id === activeRoleId);
  const toIndex = siblings.findIndex((role) => role.id === overRoleId);

  if (fromIndex < 0 || toIndex < 0) {
    return null;
  }

  const reorderedSiblings = moveArrayItem(siblings, fromIndex, toIndex);
  const reorderedTree = replaceRoleSiblings(
    roles,
    activeParentId,
    reorderedSiblings,
  );

  return {
    parentId: activeParentId,
    roleIds: reorderedSiblings.map((role) => role.id),
    tree: reorderedTree,
  };
}

export function findRoleParentId(
  roles: RoleTree,
  roleId: string,
  parentId: string | null = null,
): string | null | undefined {
  for (const role of roles) {
    if (role.id === roleId) {
      return parentId;
    }

    const result = findRoleParentId(role.children ?? [], roleId, role.id);
    if (result !== undefined) {
      return result;
    }
  }

  return undefined;
}

function getRoleSiblings(roles: RoleTree, parentId: string | null): RoleTree {
  if (parentId === null) {
    return roles;
  }

  const parent = findRoleById(roles, parentId);
  return parent?.children ?? [];
}

function replaceRoleSiblings(
  roles: RoleTree,
  parentId: string | null,
  siblings: RoleTree,
): RoleTree {
  if (parentId === null) {
    return siblings;
  }

  return roles.map((role) => {
    if (role.id === parentId) {
      return {
        ...role,
        children: siblings,
      };
    }

    return {
      ...role,
      children: role.children
        ? replaceRoleSiblings(role.children, parentId, siblings)
        : role.children,
    };
  });
}

export function findRoleById(
  roles: RoleTree,
  roleId: string,
): RoleTreeNodeDto | undefined {
  for (const role of roles) {
    if (role.id === roleId) {
      return role;
    }

    const child = findRoleById(role.children ?? [], roleId);
    if (child) {
      return child;
    }
  }

  return undefined;
}

function moveArrayItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  if (item === undefined) {
    return items;
  }

  next.splice(toIndex, 0, item);
  return next;
}
