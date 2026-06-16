import { Logger } from '@nestjs/common';
import { checkAuditRegistry } from './audit-registry.check';
import { checkErrorCodeRegistry } from './error-code-registry.check';
import { checkPermissionDatabase } from './permission-database.check';
import { checkPermissionRegistry } from './permission-registry.check';

const logger = new Logger('StartupChecks');

export async function runStartupChecks(): Promise<void> {
  checkAuditRegistry();

  checkErrorCodeRegistry();

  checkPermissionRegistry();

  await checkPermissionDatabase();

  logger.log('All checks passed.');
}
