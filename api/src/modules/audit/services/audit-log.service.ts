import { Injectable, Logger } from '@nestjs/common';
import type {
  PaginatedResponseDto,
  ParsedPaginationQueryRequestDto,
} from '@saas-forge/contracts';
import { createPaginationMeta } from '@saas-forge/contracts';
import type {
  AuditLogItemDto,
  AuditLogSortField,
  QueryAuditLogsRequest,
} from '@saas-forge/contracts/audit';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import { auditLog, getDatabase } from '@saas-forge/database';
import { and, asc, count, desc, eq, gte, ilike, lte, or } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid';
import { CreateAuditLogInput } from '../types/audit.types';

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  async queryAuditLogs(
    payload: ParsedPaginationQueryRequestDto<QueryAuditLogsRequest>,
  ): Promise<PaginatedResponseDto<AuditLogItemDto>> {
    const db = getDatabase().db;
    const keyword = payload.keyword?.trim();
    const filters = [
      keyword
        ? or(
            ilike(auditLog.actorId, `%${keyword}%`),
            ilike(auditLog.action, `%${keyword}%`),
            ilike(auditLog.resourceType, `%${keyword}%`),
            ilike(auditLog.resourceId, `%${keyword}%`),
            ilike(auditLog.reason, `%${keyword}%`),
            ilike(auditLog.message, `%${keyword}%`),
            ilike(auditLog.traceId, `%${keyword}%`),
            ilike(auditLog.ipAddress, `%${keyword}%`),
          )
        : undefined,
      payload.actorId ? eq(auditLog.actorId, payload.actorId) : undefined,
      payload.actorType ? eq(auditLog.actorType, payload.actorType) : undefined,
      payload.action ? eq(auditLog.action, payload.action) : undefined,
      payload.resourceType
        ? eq(auditLog.resourceType, payload.resourceType)
        : undefined,
      payload.resourceId
        ? eq(auditLog.resourceId, payload.resourceId)
        : undefined,
      payload.outcome ? eq(auditLog.outcome, payload.outcome) : undefined,
      payload.traceId ? eq(auditLog.traceId, payload.traceId) : undefined,
      payload.createdFrom
        ? gte(auditLog.createdAt, payload.createdFrom)
        : undefined,
      payload.createdTo
        ? lte(auditLog.createdAt, payload.createdTo)
        : undefined,
    ].filter(Boolean);
    const where = filters.length ? and(...filters) : undefined;
    const offset = (payload.page - 1) * payload.pageSize;

    const [rows, totalRows] = await Promise.all([
      db
        .select({
          id: auditLog.id,
          actorId: auditLog.actorId,
          actorType: auditLog.actorType,
          action: auditLog.action,
          resourceType: auditLog.resourceType,
          resourceId: auditLog.resourceId,
          reason: auditLog.reason,
          outcome: auditLog.outcome,
          message: auditLog.message,
          metadata: auditLog.metadata,
          ipAddress: auditLog.ipAddress,
          traceId: auditLog.traceId,
          userAgent: auditLog.userAgent,
          createdAt: auditLog.createdAt,
        })
        .from(auditLog)
        .where(where)
        .orderBy(getAuditLogOrderBy(payload.sortBy, payload.sortDirection))
        .limit(payload.pageSize)
        .offset(offset),
      db
        .select({ value: count() })
        .from(auditLog)
        .where(where)
        .then((items) => items[0]?.value ?? 0),
    ]);

    return {
      items: rows.map(toAuditLogItemDto),
      ...createPaginationMeta(
        Number(totalRows),
        payload.page,
        payload.pageSize,
      ),
    };
  }

  async log(input: CreateAuditLogInput): Promise<void> {
    try {
      const db = getDatabase().db;

      await db.insert(auditLog).values({
        id: uuidv7(),
        ...input,
      });
    } catch (error) {
      this.logger.error(
        ERROR_CODES.AUDIT_LOG_CREATE_FAILED.message,
        error instanceof Error ? error.stack : undefined,
        {
          code: ERROR_CODES.AUDIT_LOG_CREATE_FAILED.code,
          action: input.action,
          resourceType: input.resourceType,
          resourceId: input.resourceId,
          traceId: input.traceId,
        },
      );
    }
  }
}

function getAuditLogOrderBy(
  sortBy: AuditLogSortField | undefined,
  sortDirection: 'asc' | 'desc' | undefined,
) {
  const column =
    sortBy === 'actorType'
      ? auditLog.actorType
      : sortBy === 'action'
        ? auditLog.action
        : sortBy === 'resourceType'
          ? auditLog.resourceType
          : sortBy === 'outcome'
            ? auditLog.outcome
            : auditLog.createdAt;

  if (!sortBy) {
    return desc(auditLog.createdAt);
  }

  return sortDirection === 'desc' ? desc(column) : asc(column);
}

function toAuditLogItemDto(row: typeof auditLog.$inferSelect): AuditLogItemDto {
  return {
    id: row.id,
    actorId: row.actorId,
    actorType: row.actorType as AuditLogItemDto['actorType'],
    action: row.action as AuditLogItemDto['action'],
    resourceType: row.resourceType as AuditLogItemDto['resourceType'],
    resourceId: row.resourceId,
    reason: row.reason,
    outcome: row.outcome,
    message: row.message,
    metadata: row.metadata as AuditLogItemDto['metadata'],
    ipAddress: row.ipAddress,
    traceId: row.traceId,
    userAgent: row.userAgent,
    createdAt: row.createdAt,
  };
}
