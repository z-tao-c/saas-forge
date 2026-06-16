import { AuditResourceTypes } from "../../audit/definitions/audit.resource-type";
import { AuditActionDefinition } from "../../audit/definitions/audit.type";

export const ROLE_AUDIT_ACTION_DEFINITIONS = {
    CREATE: {
        code: 'role.create',
        resourceType: AuditResourceTypes.ROLE,
        baseRiskLevel: 'medium',
        metadataOptions: {
            summaryFields: ['description'],
        },
    },
    UPDATE: {
        code: 'role.update',
        resourceType: AuditResourceTypes.ROLE,
        baseRiskLevel: 'medium',
        metadataOptions: {
            summaryFields: ['description'],
        },
    },
    DELETE: {
        code: 'role.delete',
        resourceType: AuditResourceTypes.ROLE,
        baseRiskLevel: 'high',
    },
    REORDER: {
        code: 'role.reorder',
        resourceType: AuditResourceTypes.ROLE,
        baseRiskLevel: 'low',
    },
    ASSIGN_PERMISSION: {
        code: 'role.assign_permission',
        resourceType: AuditResourceTypes.ROLE,
        baseRiskLevel: 'high',
    },
} as const satisfies Record<string, AuditActionDefinition>;
