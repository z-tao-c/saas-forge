import { AuditResourceTypes } from "../../audit/definitions/audit.resource-type";
import { AuditActionDefinition } from "../../audit/definitions/audit.type";

export const USER_AUDIT_ACTION_DEFINITIONS = {
    ASSIGN_ROLE: {
        code: 'user.assign_role',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'medium'
    },
    UPDATE_STATUS: {
        code: 'user.update_status',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'high'
    },
    ASSIGN_DEFAULT_ROLE: {
        code: 'user.assign_default_role',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'low'
    },
    BATCH_UPDATE_STATUS: {
        code: 'user.batch_update_status',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'high'
    },
    UPDATE_USERNAME: {
        code: 'user.update_username',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'low'
    },
    UPDATE_AVATAR: {
        code: 'user.update_avatar',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'low'
    },
} as const satisfies Record<string, AuditActionDefinition>;
