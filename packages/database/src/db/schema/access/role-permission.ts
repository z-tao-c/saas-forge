import {
  pgTable,
  text,
  boolean,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm/relations';
import { role } from './role';
import { permission } from './permission';

export const rolePermission = pgTable(
  'role_permission',
  {
    id: text().primaryKey(),
    roleId: text('role_id')
      .notNull()
      .references(() => role.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
    permissionId: text('permission_id')
      .notNull()
      .references(() => permission.id, {
        onDelete: 'cascade',
        onUpdate: 'cascade',
      }),
    isSystem: boolean('is_system').notNull().default(false),
    isProtected: boolean('is_protected').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' })
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date().toISOString())
      .notNull(),
  },
  (table) => [
    uniqueIndex('role_permission_role_id_permission_id_unique').on(
      table.roleId,
      table.permissionId,
    ),
  ],
);

export const rolePermissionRelations = relations(rolePermission, ({ one }) => ({
  role: one(role, {
    fields: [rolePermission.roleId],
    references: [role.id],
  }),
  permission: one(permission, {
    fields: [rolePermission.permissionId],
    references: [permission.id],
  }),
}));
