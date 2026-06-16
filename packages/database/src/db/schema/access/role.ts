import {
  pgTable,
  text,
  timestamp,
  boolean,
  uniqueIndex,
  index,
  integer,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm/relations';
import { rolePermission } from './role-permission';
import { userRole } from './user-role';

export const role = pgTable(
  'role',
  {
    id: text().primaryKey(),
    // Role display name.
    name: text().notNull(),
    // Unique role code, such as admin or finance_manager.
    code: text().notNull(),
    parentId: text().references((): AnyPgColumn => role.id, {
      onDelete: 'restrict',
    }),
    rank: integer().default(10).notNull(),
    sortOrder: integer('sort_order').default(10).notNull(),
    // Role description.
    description: text(),
    type: text().default('default').notNull(),
    // Whether this is a built-in system role that cannot be deleted.
    isSystem: boolean().default(false).notNull(),
    createdAt: timestamp({ withTimezone: true, mode: 'string' })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ withTimezone: true, mode: 'string' })
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date().toISOString())
      .notNull(),
  },
  (table) => [
    uniqueIndex('roles_code_unique').on(table.code),
    index('role_parent_sort_order_idx').on(table.parentId, table.sortOrder),
  ],
);

export const roleRelations = relations(role, ({ one, many }) => ({
  parent: one(role, {
    fields: [role.parentId],
    references: [role.id],
  }),
  children: many(role),
  rolePermission: many(rolePermission),
  userRole: many(userRole),
}));
