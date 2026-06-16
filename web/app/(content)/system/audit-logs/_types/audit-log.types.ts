import type {
  AuditAction,
  AuditActorType,
  AuditLogOutcomeDto,
  AuditResourceType,
} from '@saas-forge/contracts/audit';

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export type AuditActorTypeFilter = AuditActorType | '';
export type AuditActionFilter = AuditAction | '';
export type AuditResourceTypeFilter = AuditResourceType | '';
export type AuditOutcomeFilter = AuditLogOutcomeDto | '';
