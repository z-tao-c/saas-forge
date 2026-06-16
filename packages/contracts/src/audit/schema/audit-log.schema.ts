import { z } from 'zod';
import type { PaginationQueryRequestDto } from '../../shared';
import { createPaginationRequestSchema, idSchema } from '../../shared';
import {
  AUDIT_ACTION_DEFINITIONS,
  AuditActorTypes,
  AuditResourceTypes,
  type AuditAction,
  type AuditActorType,
  type AuditResourceType,
} from '../definitions';
import type { AuditLogOutcomeDto } from '../dto/audit-log.dto';

const auditActionValues = Object.values(AUDIT_ACTION_DEFINITIONS).flatMap(
  (group) => Object.values(group).map((definition) => definition.code),
) as [AuditAction, ...AuditAction[]];

const auditActorTypeValues = Object.values(AuditActorTypes) as [
  AuditActorType,
  ...AuditActorType[],
];

const auditResourceTypeValues = Object.values(AuditResourceTypes) as [
  AuditResourceType,
  ...AuditResourceType[],
];

export const auditLogOutcomeSchema = z.enum(['success', 'failure']);

export const auditLogSortFieldSchema = z.enum([
  'createdAt',
  'actorType',
  'action',
  'resourceType',
  'outcome',
]);

export const auditActorTypeSchema = z.enum(auditActorTypeValues);
export const auditActionSchema = z.enum(auditActionValues);
export const auditResourceTypeSchema = z.enum(auditResourceTypeValues);

export type AuditLogSortField = z.infer<typeof auditLogSortFieldSchema>;

export const queryAuditLogsSchema = createPaginationRequestSchema({
  defaultPageSize: 20,
  maxPageSize: 100,
  sortFieldSchema: auditLogSortFieldSchema,
}).extend({
  actorId: idSchema.optional(),
  actorType: auditActorTypeSchema.optional(),
  action: auditActionSchema.optional(),
  resourceType: auditResourceTypeSchema.optional(),
  resourceId: z.string().trim().min(1).max(100).optional(),
  outcome: auditLogOutcomeSchema.optional(),
  traceId: z.string().trim().min(1).max(100).optional(),
  createdFrom: z.string().trim().min(1).optional(),
  createdTo: z.string().trim().min(1).optional(),
});

export type QueryAuditLogsRequest =
  PaginationQueryRequestDto<AuditLogSortField> & {
    actorId?: string | undefined;
    actorType?: AuditActorType | undefined;
    action?: AuditAction | undefined;
    resourceType?: AuditResourceType | undefined;
    resourceId?: string | undefined;
    outcome?: AuditLogOutcomeDto | undefined;
    traceId?: string | undefined;
    createdFrom?: string | undefined;
    createdTo?: string | undefined;
  };
