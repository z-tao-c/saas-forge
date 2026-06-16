import { AUDIT_ACTION_DEFINITIONS } from "./audit-action.registry";

export const AUDIT_ACTION_CONFIG = Object.fromEntries(
  Object.values(AUDIT_ACTION_DEFINITIONS).flatMap((actions) =>
    Object.values(actions).map((definition) => [
      definition.code,
      definition,
    ]),
  ),
);