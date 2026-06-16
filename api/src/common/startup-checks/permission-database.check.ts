import { Logger } from '@nestjs/common';
import {
  PERMISSION_DEFINITIONS,
  type PermissionDefinition,
} from '@saas-forge/contracts';
import { getDatabase } from '@saas-forge/database';

const logger = new Logger('PermissionDatabaseCheck');

export async function checkPermissionDatabase() {
  const db = getDatabase().db;
  const registryPermissions = Object.values(PERMISSION_DEFINITIONS);
  const registryCodes = registryPermissions.map((item) => item.code);
  const dbPermissions = await db.query.permission.findMany({
    columns: {
      code: true,
      category: true,
    },
  });
  const dbCodesSet = new Set(dbPermissions.map((item) => item.code));

  const missingCodes = registryCodes.filter((code) => !dbCodesSet.has(code));

  if (missingCodes.length > 0) {
    throw new Error(
      [
        'Permission database validation failed.',
        'Missing permission codes:',
        ...missingCodes.map((code) => `- ${code}`),
      ].join('\n'),
    );
  }

  const registryMap = new Map<string, PermissionDefinition>(
    registryPermissions.map((item) => [item.code, item]),
  );

  for (const dbPermission of dbPermissions) {
    const registryPermission = registryMap.get(dbPermission.code);

    if (!registryPermission) {
      logger.warn(`Unknown database permission: ${dbPermission.code}`);

      continue;
    }

    if (dbPermission.category !== registryPermission.category) {
      logger.warn(
        [
          'Permission category mismatch.',
          `code: ${dbPermission.code}`,
          `database: ${dbPermission.category}`,
          `registry: ${registryPermission.category}`,
        ].join('\n'),
      );
    }
  }
}
