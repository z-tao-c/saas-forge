import { Injectable } from '@nestjs/common';
import type { MenuItem } from '@saas-forge/contracts/menu';
import { getDatabase, menu, permission } from '@saas-forge/database';
import { asc, eq } from 'drizzle-orm';
import { getMenuTreeCacheKey } from '../../cache/cache-key';
import { CacheService } from '../../cache/service/cache.service';

const MENU_TREE_CACHE_TTL_SECONDS = 600;

type MenuRow = {
  id: string;
  code: string;
  name: string;
  parentId: string | null;
  description: string | null;
  openTarget: string;
  icon: string | null;
  sortOrder: number;
  path: string | null;
  isSystem: boolean;
  isActive: boolean;
  permissionId: string | null;
  permissionCode: string | null;
};

@Injectable()
export class MenuService {
  constructor(private readonly cacheService: CacheService) {}

  async queryMenus(): Promise<MenuItem[]> {
    const cacheKey = getMenuTreeCacheKey();
    const menus = await this.cacheService.getOrSet(
      cacheKey,
      async () => {
        const db = getDatabase().db;
        const rows = await db
          .select({
            id: menu.id,
            code: menu.code,
            name: menu.name,
            parentId: menu.parentId,
            description: menu.description,
            openTarget: menu.openTarget,
            icon: menu.icon,
            sortOrder: menu.sortOrder,
            path: menu.path,
            isSystem: menu.isSystem,
            isActive: menu.isActive,
            permissionId: menu.permissionId,
            permissionCode: permission.code,
          })
          .from(menu)
          .leftJoin(permission, eq(menu.permissionId, permission.id))
          .where(eq(menu.isActive, true))
          .orderBy(
            asc(menu.parentId),
            asc(menu.sortOrder),
            asc(menu.createdAt),
          );

        return buildMenuTree(rows);
      },
      {
        ttl: MENU_TREE_CACHE_TTL_SECONDS,
      },
    );

    return (menus ?? []) as MenuItem[];
  }
}

function buildMenuTree(rows: MenuRow[]): MenuItem[] {
  const nodeMap = new Map<string, MenuItem>();

  for (const row of rows) {
    const item: MenuItem = {
      id: row.id,
      code: row.code,
      name: row.name,
      parentId: row.parentId,
      sortOrder: row.sortOrder,
      isSystem: row.isSystem,
      isActive: row.isActive,
    };

    if (row.description) item.description = row.description;
    if (row.openTarget === 'self' || row.openTarget === 'blank')
      item.openTarget = row.openTarget;
    if (row.icon) item.icon = row.icon;
    if (row.path) item.path = row.path;
    if (row.permissionId) item.permissionId = row.permissionId;
    if (row.permissionCode) item.permission = row.permissionCode;

    nodeMap.set(row.id, item);
  }

  const roots: MenuItem[] = [];

  for (const row of rows) {
    const node = nodeMap.get(row.id)!;

    const parent = row.parentId ? nodeMap.get(row.parentId) : undefined;
    if (parent) {
      parent.children = parent.children ?? [];
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
