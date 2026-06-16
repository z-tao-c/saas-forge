import { pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm/relations';
import { rolePermission } from './role-permission';

export const permission = pgTable(
  'permission',
  {
    id: text().primaryKey(),

    // Unique permission code, such as user.create or order.read.
    code: text().notNull(),

    // Permission category, such as user, order, or system.
    category: text().default('default').notNull(),

    createdAt: timestamp({ withTimezone: true, mode: 'string' })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ withTimezone: true, mode: 'string' })
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date().toISOString())
      .notNull(),
  },
  (table) => [uniqueIndex('permissions_code_unique').on(table.code)],
);

export const permissionRelations = relations(permission, ({ many }) => ({
  rolePermission: many(rolePermission),
}));
