import {
  AUDIT_ACTION_DEFINITIONS,
  AuditActorTypes,
  AuditResourceTypes,
  type AuditAction,
  type AuditActorType,
  type AuditResourceType,
} from '@saas-forge/contracts/audit';

export const AUDIT_ACTOR_TYPE_OPTIONS = Object.values(
  AuditActorTypes,
) as AuditActorType[];

export const AUDIT_RESOURCE_TYPE_OPTIONS = Object.values(
  AuditResourceTypes,
) as AuditResourceType[];

export const AUDIT_ACTION_OPTIONS = Object.values(
  AUDIT_ACTION_DEFINITIONS,
).flatMap((group) =>
  Object.values(group).map((definition) => definition.code),
) as AuditAction[];

export const AUDIT_OUTCOME_OPTIONS = ['success', 'failure'] as const;

export function formatCodeLabel(value?: string | null) {
  if (!value) return '-';
  return value
    .split(/[-_.:]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getAuditActionI18nKey(action: string) {
  return `audit.action.${action}`;
}
