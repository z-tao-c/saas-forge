import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
} from 'drizzle-orm/pg-core';
import { AnyPgColumn } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { permission } from '../access';

export const menu = pgTable('menu', {
  id: text().primaryKey().notNull(),
  code: text().notNull().unique(),
  name: text().notNull(),
  parentId: text().references((): AnyPgColumn => menu.id, {
    onDelete: 'restrict',
  }),
  description: text(),
  openTarget: text().default('self').notNull(),
  icon: text(),
  sortOrder: integer().notNull(),
  path: text(),
  isSystem: boolean().default(false).notNull(),
  isActive: boolean().default(true).notNull(),
  permissionId: text().references(() => permission.id, {
    onDelete: 'restrict',
  }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' })
    .default(sql`CURRENT_TIMESTAMP`)
    .$onUpdate(() => new Date().toISOString())
    .notNull(),
});
