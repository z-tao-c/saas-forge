import { pgTable, text, timestamp, boolean, unique } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm/relations';
import { session } from './session';
import { account } from './account';
import { userRole } from '../access';

export const user = pgTable(
  'user',
  {
    id: text().primaryKey().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean().notNull(),
    image: text(),
    createdAt: timestamp({ withTimezone: true, mode: 'string' })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ withTimezone: true, mode: 'string' })
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date().toISOString())
      .notNull(),
    phoneNumber: text(),
    phoneNumberVerified: boolean(),
    status: text({ enum: ['active', 'locked', 'disabled'] })
      .default('active')
      .notNull(),
    lockedUntil: timestamp('locked_until', {
      withTimezone: true,
      mode: 'string',
    }),
  },
  (table) => [
    unique('user_email_key').on(table.email),
    unique('user_phoneNumber_key').on(table.phoneNumber),
  ],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  userRole: many(userRole),
}));
