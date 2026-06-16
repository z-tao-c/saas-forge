import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export * from './schema';

export type DatabaseClient = {
  db: NodePgDatabase<typeof schema>;
  pool: Pool;
};

type Transaction = Parameters<
  Parameters<DatabaseClient['db']['transaction']>[0]
>[0];

export type DatabaseQueryClient = DatabaseClient['db'] | Transaction;

let database: DatabaseClient | null = null;

/**
 * Retrieve the global singleton database instance.
 * Suitable for web services, NestJS, Next.js route handlers, and long-running processes.
 */
export function getDatabase(
  connectionString = process.env.DATABASE_URL,
): DatabaseClient {
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is required to initialize the database client.',
    );
  }

  if (database) {
    return database;
  }

  const pool = new Pool({
    connectionString,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  const db = drizzle(pool, { schema });

  database = { db, pool };
  return database;
}

/**
 * Proactively close the connection pool.
 * Usually only called when the script, test, or process exits.
 */
export async function closeDatabase(): Promise<void> {
  if (!database) {
    return;
  }

  await database.pool.end();
  database = null;
}
