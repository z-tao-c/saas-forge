import type { RoleTreeNodeDto } from '@saas-forge/contracts/access/role';
import { role } from '@saas-forge/database';

export function toRoleTreeNodeDto(
  value: typeof role.$inferSelect,
): RoleTreeNodeDto {
  return {
    id: value.id,
    name: value.name,
    code: value.code,
    parentId: value.parentId ?? undefined,
    rank: value.rank,
    sortOrder: value.sortOrder,
    description: value.description ?? undefined,
    type: value.type,
    isSystem: value.isSystem,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

export function normalizeOptionalText(value?: string | null) {
  return value?.trim() || null;
}

export function buildRoleTree(
  rows: Array<typeof role.$inferSelect>,
): RoleTreeNodeDto[] {
  const nodeMap = new Map<string, RoleTreeNodeDto>();
  const roots: RoleTreeNodeDto[] = [];

  for (const item of rows) {
    nodeMap.set(item.id, {
      id: item.id,
      name: item.name,
      code: item.code,
      parentId: item.parentId ?? undefined,
      children: [],
      rank: item.rank,
      sortOrder: item.sortOrder,
      description: item.description ?? undefined,
      type: item.type,
      isSystem: item.isSystem,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    });
  }

  for (const item of rows) {
    const currentNode = nodeMap.get(item.id)!;

    if (item.parentId) {
      const parentNode = nodeMap.get(item.parentId);

      if (parentNode) {
        parentNode.children ??= [];
        parentNode.children.push(currentNode);
      } else {
        roots.push(currentNode);
      }
    } else {
      roots.push(currentNode);
    }
  }

  sortRoleTree(roots);

  return roots;
}

function sortRoleTree(nodes: RoleTreeNodeDto[]) {
  nodes.sort(
    (a, b) =>
      a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt),
  );

  for (const node of nodes) {
    if (node.children?.length) {
      sortRoleTree(node.children);
    } else {
      delete node.children;
    }
  }
}
