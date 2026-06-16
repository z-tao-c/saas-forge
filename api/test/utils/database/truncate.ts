import * as schema from '@saas-forge/database';
import { getDatabase, type DatabaseQueryClient } from '@saas-forge/database';
import { sql } from 'drizzle-orm';
import { getTableName, isTable, type Table } from 'drizzle-orm/table';

function quoteIdentifier(identifier: string): string {
  return `"${identifier.replaceAll('"', '""')}"`;
}

function getSchemaTableNames(): string[] {
  return (Object.values(schema) as unknown[])
    .filter((value): value is Table => isTable(value))
    .map((table) => quoteIdentifier(getTableName(table)))
    .sort();
}

export async function truncateAllTables(
  client: DatabaseQueryClient = getDatabase().db,
): Promise<void> {
  const tableNames = getSchemaTableNames();
  if (tableNames.length === 0) {
    return;
  }

  await client.execute(
    sql.raw(`
      truncate table
      ${tableNames.join(', ')}
      restart identity
      cascade
    `),
  );
}
