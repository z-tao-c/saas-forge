import type { PaginatedResponseDto } from '@saas-forge/contracts';
import type {
  AuditLogItemDto,
  QueryAuditLogsRequest,
} from '@saas-forge/contracts/audit';
import { requestClient } from '../../lib/request/client';

export function getAuditLogs(
  params?: QueryAuditLogsRequest,
): Promise<PaginatedResponseDto<AuditLogItemDto>> {
  return requestClient.get<PaginatedResponseDto<AuditLogItemDto>>(
    '/audit/logs',
    params ? { params } : undefined,
  );
}
