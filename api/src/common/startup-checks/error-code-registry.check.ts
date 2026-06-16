import { ERROR_CODES } from '@saas-forge/contracts/error';

export function checkErrorCodeRegistry(): void {
  const codeMap = new Map<string, string>();

  for (const [name, definition] of Object.entries(ERROR_CODES)) {
    const existing = codeMap.get(definition.code);

    if (existing) {
      throw new Error(
        [
          'Duplicate error code detected.',
          `code: ${definition.code}`,
          `current: ${name}`,
          `existing: ${existing}`,
        ].join('\n'),
      );
    }

    codeMap.set(definition.code, name);
  }
}
