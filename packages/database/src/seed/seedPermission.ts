import { PERMISSION_DEFINITIONS } from '@saas-forge/contracts/authz';
import { type PermissionDefinition } from '@saas-forge/contracts/authz';
import { loadEnv } from '@saas-forge/shared';
import { inArray, sql } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import { closeDatabase, getDatabase } from '../db';
import { menu, permission, rolePermission } from '../db/schema';

export type SeedPermissionsOptions = {
  connectionString?: string;
};

function isPermission(obj: unknown): obj is PermissionDefinition {
  if (typeof obj !== 'object' || obj === null) return false;

  const value = obj as Record<string, unknown>;

  return (
    typeof value.code === 'string' &&
    typeof value.category === 'string'
  );
}

export function getAllPermissions(): PermissionDefinition[] {
  return Object.values(PERMISSION_DEFINITIONS).filter(isPermission);
}

export async function seedPermissions(options: SeedPermissionsOptions = {}) {
  loadEnv();

  const { db } = getDatabase(
    options.connectionString ?? process.env.DATABASE_URL,
  );
  const permissions = getAllPermissions();

  if (permissions.length === 0) {
    console.log('No permissions found in registry.');
    return;
  }

  await db.transaction(async (tx) => {
    const existingPermissions = await tx
      .select({
        id: permission.id,
        code: permission.code,
        category: permission.category,
      })
      .from(permission);
    const existingPermissionByCode = new Map(
      existingPermissions.map((item) => [item.code, item]),
    );
    const desiredPermissionCodeSet = new Set(
      permissions.map((item) => item.code),
    );

    const changedPermissions = permissions.filter((item) => {
      const existing = existingPermissionByCode.get(item.code);

      if (!existing) {
        return true;
      }

      return existing.category !== item.category;
    });

    if (changedPermissions.length > 0) {
      await tx
        .insert(permission)
        .values(
          changedPermissions.map((item) => ({
            id: uuidv7(),
            code: item.code,
            category: item.category,
          })),
        )
        .onConflictDoUpdate({
          target: permission.code,
          set: {
            category: sql.raw('excluded.category'),
            updatedAt: new Date().toISOString(),
          },
          setWhere: sql`
            ${permission.category} is distinct from excluded.category
          `,
        });
    }

    const stalePermissions = existingPermissions.filter(
      (item) => !desiredPermissionCodeSet.has(item.code),
    );
    const stalePermissionIds = stalePermissions.map((item) => item.id);

    let deletedPermissionCount = 0;
    let skippedPermissionCount = 0;

    if (stalePermissionIds.length > 0) {
      const referencedRolePermissions = await tx
        .select({
          permissionId: rolePermission.permissionId,
        })
        .from(rolePermission)
        .where(inArray(rolePermission.permissionId, stalePermissionIds))
        .groupBy(rolePermission.permissionId);
      const referencedMenus = await tx
        .select({
          permissionId: menu.permissionId,
        })
        .from(menu)
        .where(inArray(menu.permissionId, stalePermissionIds))
        .groupBy(menu.permissionId);
      const referencedPermissionIdSet = new Set(
        [
          ...referencedRolePermissions.map((item) => item.permissionId),
          ...referencedMenus.map((item) => item.permissionId),
        ].filter((id): id is string => typeof id === 'string'),
      );
      const deletablePermissionIds = stalePermissionIds.filter(
        (id) => !referencedPermissionIdSet.has(id),
      );
      const skippedPermissions = stalePermissions.filter((item) =>
        referencedPermissionIdSet.has(item.id),
      );
      skippedPermissionCount = skippedPermissions.length;

      if (skippedPermissions.length > 0) {
        console.warn(
          [
            `Skipped ${skippedPermissions.length} deprecated permissions because they are still referenced by roles or menus.`,
            'Remove those associations in the web console before syncing again:',
            skippedPermissions.map((item) => `- ${item.code}`).join('\n'),
          ].join('\n'),
        );
      }

      if (deletablePermissionIds.length > 0) {
        const deletedPermissions = await tx
          .delete(permission)
          .where(inArray(permission.id, deletablePermissionIds))
          .returning({ id: permission.id });
        deletedPermissionCount = deletedPermissions.length;
      }
    }

    const insertedCount = changedPermissions.filter(
      (item) => !existingPermissionByCode.has(item.code),
    ).length;
    const updatedCount = changedPermissions.length - insertedCount;
    const unchangedCount = permissions.length - changedPermissions.length;

    console.log(
      `Synced ${permissions.length} permissions. Inserted ${insertedCount}, updated ${updatedCount}, deleted ${deletedPermissionCount}, skipped ${skippedPermissionCount}, unchanged ${unchangedCount}.`,
    );
  });
}

if (require.main === module) {
  seedPermissions()
    .catch((error) => {
      console.error('Permission seed failed:', error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDatabase();
    });
}
