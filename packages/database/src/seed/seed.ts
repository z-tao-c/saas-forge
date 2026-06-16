import { closeDatabase, getDatabase } from '../db';
import { sql } from 'drizzle-orm';
import * as schema from '../db/schema';
import * as initData from './initData';
import { loadEnv } from '@saas-forge/shared';
import { v7 as uuidv7 } from 'uuid';
import { getAllPermissions } from './seedPermission';
import { buildMenuRows } from './seedMenu';

export type SeedDatabaseOptions = {
  connectionString?: string;
};

const TRUNCATE_TABLES = [
  '"menu"',
  '"user_role"',
  '"role_permission"',
  '"role"',
  '"permission"',
  '"verification"',
  '"session"',
  '"account"',
  '"user"',
];

export const seedDatabase = async (options: SeedDatabaseOptions = {}) => {
  loadEnv();
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run destructive seed in production');
  }
  const { db } = getDatabase(
    options.connectionString ?? process.env.DATABASE_URL,
  );
  const permissions = getAllPermissions();
  await db.transaction(async (tx) => {
    console.log('Start truncating tables...');

    await tx.execute(
      sql.raw(`
                truncate table
                ${TRUNCATE_TABLES.join(', ')}
                cascade
            `),
    );

    console.log('Truncate success.');

    await tx.insert(schema.user).values(initData.users);
    console.log(`Inserted ${initData.users.length} users.`);

    await tx.insert(schema.account).values(initData.accounts);
    console.log(`Inserted ${initData.accounts.length} accounts.`);

    await tx.insert(schema.role).values(initData.roles);
    console.log(`Inserted ${initData.roles.length} roles.`);

    await tx.insert(schema.userRole).values(initData.userRoles);
    console.log(`Inserted ${initData.userRoles.length} user roles.`);

    const dbPermissions: (typeof schema.permission.$inferInsert)[] = [];
    const permissionIdByCode = new Map<string, string>();
    for (const permission of permissions) {
      const pId = uuidv7();
      permissionIdByCode.set(permission.code, pId);
      dbPermissions.push({
        ...permission,
        id: pId,
      });
    }
    await tx.insert(schema.permission).values(dbPermissions);
    console.log(`Inserted ${dbPermissions.length} permissions.`);

    const dbMenus = buildMenuRows(initData.menus, null, permissionIdByCode);
    if (dbMenus.length > 0) {
      await tx.insert(schema.menu).values(dbMenus);
    }
    console.log(`Inserted ${dbMenus.length} menus.`);
  });
  console.log('Seed completed successfully.');
};

if (require.main === module) {
  seedDatabase()
    .catch((error) => {
      console.error('Seed failed:', error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDatabase();
    });
}
