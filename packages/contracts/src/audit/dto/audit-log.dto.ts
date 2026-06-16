import type {
  AuditAction,
  AuditActorType,
  AuditResourceType,
} from '../definitions';

export type AuditLogOutcomeDto = 'success' | 'failure';

export type AuditLogItemDto = {
  id: string;
  actorId?: string | null | undefined;
  actorType: AuditActorType;
  action: AuditAction;
  resourceType: AuditResourceType;
  resourceId?: string | null | undefined;
  reason?: string | null | undefined;
  outcome: AuditLogOutcomeDto;
  message?: string | null | undefined;
  metadata?: Record<string, unknown> | null | undefined;
  ipAddress?: string | null | undefined;
  traceId?: string | null | undefined;
  userAgent?: string | null | undefined;
  createdAt: string;
};
