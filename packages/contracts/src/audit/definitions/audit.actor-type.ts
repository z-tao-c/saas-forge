export const AuditActorTypes = {
  USER: 'user',
  SYSTEM: 'system',
  API_KEY: 'api_key',
  SCHEDULER: 'scheduler',
} as const;

export type AuditActorType =
  (typeof AuditActorTypes)[keyof typeof AuditActorTypes];