import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { closeDatabase, getDatabase } from '@saas-forge/database';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import fs from 'node:fs/promises';
import path from 'node:path';

const TEST_CONTAINER_INFO_FILE = path.resolve(__dirname, '..', '.testcontainer.json');
const MIGRATIONS_FOLDER = path.resolve(
  __dirname,
  '..',
  '..',
  'packages',
  'database',
  'drizzle',
);

export default async function globalSetup() {
  const container = await new PostgreSqlContainer('postgres:17')
    .withDatabase('test_db')
    .withUsername('postgres')
    .withPassword('postgres')
    .start();

  const info = {
    host: container.getHost(),
    port: container.getPort(),
    database: container.getDatabase(),
    username: container.getUsername(),
    password: container.getPassword(),
    containerId: container.getId(),
  };

  const databaseUrl =
    `postgresql://${info.username}:${info.password}` +
    `@${info.host}:${info.port}/${info.database}`;

  process.env.DATABASE_URL = databaseUrl;
  process.env.TEST_DATABASE_URL = databaseUrl;

  const { db } = getDatabase(databaseUrl);
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  await closeDatabase();

  await fs.writeFile(TEST_CONTAINER_INFO_FILE, JSON.stringify(info));
}
