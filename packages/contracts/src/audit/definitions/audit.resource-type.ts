export const AuditResourceTypes = {
    USER: 'user',
    ROLE: 'role',
    PERMISSION: 'permission',
    AUTH: 'auth',
} as const;

export type AuditResourceType =
    (typeof AuditResourceTypes)[keyof typeof AuditResourceTypes];