import { SetMetadata } from '@nestjs/common';
import { AuditLogOptions } from '../types/audit.types';

export const AUDIT_LOG_METADATA = Symbol('AUDIT_LOG_METADATA');

export function AuditLog(options: AuditLogOptions) {
  const { action, ...rest } = options;

  if (!action) {
    throw new Error('@AuditLog action cannot be empty');
  }

  return SetMetadata(AUDIT_LOG_METADATA , {
    action,
    ...rest,
  } satisfies AuditLogOptions);
}
