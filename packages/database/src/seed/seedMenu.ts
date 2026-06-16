import { loadEnv } from '@saas-forge/shared';
import { eq, sql } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import { closeDatabase, getDatabase } from '../db';
import { menu, permission } from '../db/schema';
import * as initData from './initData';

export type SeedMenusOptions = {
  connectionString?: string;
};

type MenuRow = typeof menu.$inferInsert;
type ExistingMenu = {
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
};

export function buildMenuRows(
  menus: typeof initData.menus,
  parentId: string | null,
  permissionIdByCode: Map<string, string>,
  existingMenuIdByCode: Map<string, string> = new Map(),
): MenuRow[] {
  return menus.flatMap((item, index) => {
    const id = existingMenuIdByCode.get(item.code) ?? uuidv7();
    const permissionId = item.permissionCode
      ? permissionIdByCode.get(item.permissionCode)
      : null;

    if (item.permissionCode && !permissionId) {
      throw new Error(
        `Permission not found for menu ${item.code}: ${item.permissionCode}`,
      );
    }

    const row: MenuRow = {
      id,
      code: item.code,
      name: item.name,
      parentId,
      icon: item.icon,
      openTarget: 'self',
      sortOrder: (index + 1) * 10,
      isSystem: true,
      isActive: true,
      permissionId,
    };

    if (item.description) {
      row.description = item.description;
    }

    if (item.path) {
      row.path = item.path;
    }

    return [
      row,
      ...buildMenuRows(
        item.children ?? [],
        id,
        permissionIdByCode,
        existingMenuIdByCode,
      ),
    ];
  });
}

export async function seedMenus(options: SeedMenusOptions = {}) {
  loadEnv();

  const { db } = getDatabase(
    options.connectionString ?? process.env.DATABASE_URL,
  );

  await db.transaction(async (tx) => {
    const permissions = await tx
      .select({
        id: permission.id,
        code: permission.code,
      })
      .from(permission);
    const permissionIdByCode = new Map(
      permissions.map((item) => [item.code, item.id]),
    );

    const existingMenus = await tx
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
      })
      .from(menu);
    const existingMenuByCode = new Map(
      existingMenus.map((item) => [item.code, item]),
    );
    const existingMenuIdByCode = new Map(
      existingMenus.map((item) => [item.code, item.id]),
    );

    const desiredMenus = buildMenuRows(
      initData.menus,
      null,
      permissionIdByCode,
      existingMenuIdByCode,
    );
    const desiredCodeSet = new Set(desiredMenus.map((item) => item.code));

    const staleSystemMenus = existingMenus.filter(
      (item) => item.isSystem && !desiredCodeSet.has(item.code),
    );
    const staleCodes = orderMenusByDepthDesc(staleSystemMenus).map(
      (item) => item.code,
    );

    for (const code of staleCodes) {
      await tx.delete(menu).where(eq(menu.code, code));
    }

    const changedMenus = desiredMenus.filter((item) => {
      const existing = existingMenuByCode.get(item.code);

      if (!existing) {
        return true;
      }

      return isMenuChanged(existing, item);
    });

    if (changedMenus.length > 0) {
      await tx
        .insert(menu)
        .values(changedMenus)
        .onConflictDoUpdate({
          target: menu.code,
          set: {
            name: sql.raw('excluded.name'),
            parentId: sql.raw('excluded."parentId"'),
            description: sql.raw('excluded.description'),
            openTarget: sql.raw('excluded."openTarget"'),
            icon: sql.raw('excluded.icon'),
            sortOrder: sql.raw('excluded."sortOrder"'),
            path: sql.raw('excluded.path'),
            isSystem: sql.raw('excluded."isSystem"'),
            isActive: sql.raw('excluded."isActive"'),
            permissionId: sql.raw('excluded."permissionId"'),
            updatedAt: new Date().toISOString(),
          },
          setWhere: sql`
            ${menu.name} is distinct from excluded.name
            or ${menu.parentId} is distinct from excluded."parentId"
            or ${menu.description} is distinct from excluded.description
            or ${menu.openTarget} is distinct from excluded."openTarget"
            or ${menu.icon} is distinct from excluded.icon
            or ${menu.sortOrder} is distinct from excluded."sortOrder"
            or ${menu.path} is distinct from excluded.path
            or ${menu.isSystem} is distinct from excluded."isSystem"
            or ${menu.isActive} is distinct from excluded."isActive"
            or ${menu.permissionId} is distinct from excluded."permissionId"
          `,
        });
    }

    const insertedCount = changedMenus.filter(
      (item) => !existingMenuByCode.has(item.code),
    ).length;
    const updatedCount = changedMenus.length - insertedCount;
    const unchangedCount = desiredMenus.length - changedMenus.length;

    console.log(
      `Synced ${desiredMenus.length} menus. Inserted ${insertedCount}, updated ${updatedCount}, deleted ${staleCodes.length}, unchanged ${unchangedCount}.`,
    );
  });
}

function isMenuChanged(existing: ExistingMenu, desired: MenuRow): boolean {
  return (
    existing.name !== desired.name ||
    existing.parentId !== (desired.parentId ?? null) ||
    existing.description !== (desired.description ?? null) ||
    existing.openTarget !== (desired.openTarget ?? 'self') ||
    existing.icon !== (desired.icon ?? null) ||
    existing.sortOrder !== desired.sortOrder ||
    existing.path !== (desired.path ?? null) ||
    existing.isSystem !== desired.isSystem ||
    existing.isActive !== desired.isActive ||
    existing.permissionId !== (desired.permissionId ?? null)
  );
}

function orderMenusByDepthDesc(items: ExistingMenu[]): ExistingMenu[] {
  const itemById = new Map(items.map((item) => [item.id, item]));

  return [...items].sort((a, b) => getDepth(b, itemById) - getDepth(a, itemById));
}

function getDepth(
  item: ExistingMenu,
  itemById: Map<string, ExistingMenu>,
): number {
  let depth = 0;
  let parentId = item.parentId;

  while (parentId) {
    const parent = itemById.get(parentId);

    if (!parent) {
      break;
    }

    depth += 1;
    parentId = parent.parentId;
  }

  return depth;
}

if (require.main === module) {
  seedMenus()
    .catch((error) => {
      console.error('Menu seed failed:', error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDatabase();
    });
}
