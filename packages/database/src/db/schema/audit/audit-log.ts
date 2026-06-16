import {
    pgTable,
    text,
    jsonb,
    timestamp,
    index
} from 'drizzle-orm/pg-core';
import { user } from '../auth';
import { sql } from 'drizzle-orm';

export const auditLog = pgTable(
    'audit_log',
    {
        id: text().primaryKey().notNull(),
        actorId: text().references(() => user.id, {
            onDelete: 'set null',
            onUpdate: 'cascade'
        }),
        actorType: text().notNull(),
        action: text().notNull(),
        resourceType: text().notNull(),
        resourceId: text(),
        reason: text(),
        outcome: text({ enum: ['success', 'failure'] })
            .default('success')
            .notNull(),
        message: text(),
        metadata: jsonb(),
        ipAddress: text(),
        traceId: text(),
        userAgent: text(),
        createdAt: timestamp({ withTimezone: true, mode: 'string' })
            .default(sql`CURRENT_TIMESTAMP`)
            .notNull(),
    },
    (table) => [
        index('audit_log_actor_id_idx').on(table.actorId),
        index('audit_log_action_idx').on(table.action),
        index('audit_log_resource_idx').on(table.resourceType, table.resourceId),
        index('audit_log_created_at_idx').on(table.createdAt),
        index('audit_log_outcome_idx').on(table.outcome),
        index('audit_log_trace_id_idx').on(table.traceId),
    ],
)
