import { AuditResourceTypes } from "../audit/definitions/audit.resource-type";
import { AuditActionDefinition } from "../audit/definitions/audit.type";

export const AUTH_AUDIT_ACTION_DEFINITIONS = {
    LOGIN: {
        code: 'auth.login',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'low'
    },
    LOGOUT: {
        code: 'auth.logout',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'low'
    },
    REGISTER: {
        code: 'auth.register',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'low'
    },
    OPT_VERIFY: {
        code: 'auth.otp_verify',
        resourceType: AuditResourceTypes.AUTH,
        baseRiskLevel: 'low'
    },
    RESET_PASSWORD: {
        code: 'auth.reset_password',
        resourceType: AuditResourceTypes.USER,
        baseRiskLevel: 'medium'
    }
} as const satisfies Record<string, AuditActionDefinition>;