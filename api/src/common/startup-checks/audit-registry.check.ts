// common/startup-checks/audit-registry.check.ts

import { AUDIT_ACTION_DEFINITIONS } from '@saas-forge/contracts/audit';

export function checkAuditRegistry(): void {
  const codeMap = new Map<string, string>();

  for (const [group, actions] of Object.entries(
    AUDIT_ACTION_DEFINITIONS,
  )) {
    for (const [name, definition] of Object.entries(actions)) {
      const existing = codeMap.get(definition.code);

      if (existing) {
        throw new Error(
          [
            'Duplicate audit action code detected.',
            `code: ${definition.code}`,
            `current: ${group}.${name}`,
            `existing: ${existing}`,
          ].join('\n'),
        );
      }

      codeMap.set(definition.code, `${group}.${name}`);
    }
  }
}