import { closeDatabase, getDatabase } from '@saas-forge/database';
import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import path from 'node:path';
import { workspaceRoot } from './env';

const migrationsFolder = path.join(
  workspaceRoot,
  'packages',
  'database',
  'drizzle',
);

export type StartedTestPostgres = {
  container: StartedPostgreSqlContainer;
  databaseUrl: string;
  stop: () => Promise<void>;
};

export async function startTestPostgres(): Promise<StartedTestPostgres> {
  const container = await new PostgreSqlContainer('postgres:16')
    .withDatabase('test_db')
    .withUsername('postgres')
    .withPassword('postgres')
    .start();

  const databaseUrl =
    `postgresql://${container.getUsername()}:${container.getPassword()}` +
    `@${container.getHost()}:${container.getPort()}/${container.getDatabase()}`;

  try {
    const { db } = getDatabase(databaseUrl);
    await migrate(db, { migrationsFolder });
    await closeDatabase();

    return {
      container,
      databaseUrl,
      async stop() {
        await closeDatabase();
        await container.stop();
      },
    };
  } catch (error) {
    await closeDatabase();
    await container.stop();
    throw error;
  }
}
