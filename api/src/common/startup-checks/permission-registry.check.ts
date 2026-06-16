import { PERMISSION_DEFINITIONS } from '@saas-forge/contracts/authz';

export function checkPermissionRegistry(): void {
  const codeMap = new Map<string, string>();

  for (const [key, definition] of Object.entries(
    PERMISSION_DEFINITIONS,
  )) {
    const existing = codeMap.get(definition.code);

    if (existing) {
      throw new Error(
        [
          'Duplicate permission code detected.',
          `code: ${definition.code}`,
          `current: ${key}`,
          `existing: ${existing}`,
        ].join('\n'),
      );
    }

    codeMap.set(definition.code, key);
  }
}