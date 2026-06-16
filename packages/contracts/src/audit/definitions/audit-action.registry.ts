import { ROLE_AUDIT_ACTION_DEFINITIONS } from "../../access/role/role.audit";
import { USER_AUDIT_ACTION_DEFINITIONS } from "../../access/user/user.audit";
import { AUTH_AUDIT_ACTION_DEFINITIONS } from "../../auth/auth.auth";
import { AuditActionDefinition } from "./audit.type";

export const AUDIT_ACTION_DEFINITIONS = {
    ROLE: ROLE_AUDIT_ACTION_DEFINITIONS,
    USER: USER_AUDIT_ACTION_DEFINITIONS,
    AUTH: AUTH_AUDIT_ACTION_DEFINITIONS,
} as const satisfies Record<string, Record<string, AuditActionDefinition>>;