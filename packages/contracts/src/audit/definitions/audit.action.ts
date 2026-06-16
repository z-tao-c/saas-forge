import { AUDIT_ACTION_DEFINITIONS } from "./audit-action.registry";

type AuditActionDefinitions = typeof AUDIT_ACTION_DEFINITIONS;

type ExtractAuditActions<T> = {
  readonly [Group in keyof T]: {
    readonly [Name in keyof T[Group]]: T[Group][Name] extends {
      readonly code: infer Code;
    }
      ? Code
      : never;
  };
};

export const AuditActions = Object.fromEntries(
  Object.entries(AUDIT_ACTION_DEFINITIONS).map(([group, actions]) => [
    group,
    Object.fromEntries(
      Object.entries(actions).map(([name, definition]) => [
        name,
        definition.code,
      ]),
    ),
  ]),
) as ExtractAuditActions<AuditActionDefinitions>;

export type AuditAction = {
  [Group in keyof typeof AuditActions]: {
    [Name in keyof (typeof AuditActions)[Group]]: (typeof AuditActions)[Group][Name];
  }[keyof (typeof AuditActions)[Group]];
}[keyof typeof AuditActions];