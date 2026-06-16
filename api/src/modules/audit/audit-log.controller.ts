import { Controller, Get, Query } from '@nestjs/common';
import type {
  PaginatedResponseDto,
  ParsedPaginationQueryRequestDto,
} from '@saas-forge/contracts';
import type {
  AuditLogItemDto,
  QueryAuditLogsRequest,
} from '@saas-forge/contracts/audit';
import { queryAuditLogsSchema } from '@saas-forge/contracts/audit';
import { PermissionCodes } from '@saas-forge/contracts/authz';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { RequirePermission } from '../access/authorization/require-permission.decorator';
import { AuditLogService } from './services/audit-log.service';

@Controller('audit')
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get('logs')
  @RequirePermission({
    permissions: [PermissionCodes.AUDIT_LOG_READ],
  })
  async getAuditLogs(
    @Query(new ZodValidationPipe(queryAuditLogsSchema))
    payload: ParsedPaginationQueryRequestDto<QueryAuditLogsRequest>,
  ): Promise<PaginatedResponseDto<AuditLogItemDto>> {
    return this.auditLogService.queryAuditLogs(payload);
  }
}
