import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { AUDIT_ACTION_CONFIG } from '@saas-forge/contracts/audit';
import { Reflector } from '@nestjs/core';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { getAccessContext } from '../../../common/context/access-context';
import { getRequestContext } from '../../../common/context/request-context';
import { SELF_RESOURCE_ID } from '../audit.constant';
import {
  getAuditRuntimeContext,
  runAuditRuntimeContext,
} from '../context/audit-runtime-context';
import { AUDIT_LOG_METADATA } from '../decorators/audit-log.decorator';
import { AuditLogService } from '../services/audit-log.service';
import { AuditLogOptions, CreateAuditLogInput } from '../types/audit.types';
import { buildRequestAuditMetadata } from '../utils/audit-request-metadata.util';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly service: AuditLogService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const metadata = this.reflector.get<AuditLogOptions>(
      AUDIT_LOG_METADATA,
      context.getHandler(),
    );

    if (!metadata) {
      return next.handle();
    }

    const aCtx = getAccessContext();
    const requestContext = getRequestContext();
    const baseAuditPayload: Omit<CreateAuditLogInput, 'outcome'> = {
      ...metadata,
      resourceId: resolveAuditResourceId(metadata.resourceId, context),
      actorType: 'user' as const,
      resourceType:
        metadata.resourceType ??
        AUDIT_ACTION_CONFIG[metadata.action]!.resourceType,
    };
    if (aCtx?.userId) baseAuditPayload.actorId = aCtx.userId;
    if (requestContext?.traceId)
      baseAuditPayload.traceId = requestContext.traceId;
    if (requestContext?.ipAddress)
      baseAuditPayload.ipAddress = requestContext.ipAddress;
    if (requestContext?.userAgent)
      baseAuditPayload.userAgent = requestContext.userAgent;

    const request = context.switchToHttp().getRequest<{
      body?: unknown;
      params?: unknown;
      query?: unknown;
    }>();
    const buildAuditMetadata = (
      auditContext: ReturnType<typeof getAuditRuntimeContext>,
    ) => {
      const auditMetadata = {
        ...metadata.metadata,
        ...auditContext?.metadata,
      };

      return Object.keys(auditMetadata).length
        ? auditMetadata
        : buildRequestAuditMetadata(request);
    };

    return new Observable((subscriber) =>
      runAuditRuntimeContext(() => {
        const subscription = next
          .handle()
          .pipe(
            tap(() => {
              const auditContext = getAuditRuntimeContext();
              void this.service.log({
                ...baseAuditPayload,
                ...auditContext,
                metadata: buildAuditMetadata(auditContext),
                outcome: 'success',
              });
            }),
            catchError((error) => {
              const auditContext = getAuditRuntimeContext();
              void this.service.log({
                ...baseAuditPayload,
                ...auditContext,
                metadata: buildAuditMetadata(auditContext),
                outcome: 'failure',
                message: error.message ?? ERROR_CODES.UNKNOWN_ERROR.message,
              });
              return throwError(() => error);
            }),
          )
          .subscribe(subscriber);

        return () => subscription.unsubscribe();
      }),
    );
  }
}

function resolveAuditResourceId(
  resourceId: AuditLogOptions['resourceId'],
  context: ExecutionContext,
) {
  if (resourceId === SELF_RESOURCE_ID) {
    return getAccessContext()?.userId;
  }

  return resolveAuditValue(resourceId, context);
}

function resolveAuditValue(
  value:
    | string
    | ((request: {
        params: Record<string, string>;
        query: Record<string, unknown>;
        body: unknown;
      }) => string | undefined)
    | undefined,
  context: ExecutionContext,
): string | undefined {
  const request = context.switchToHttp().getRequest<{
    params: Record<string, string>;
    query: Record<string, unknown>;
    body: unknown;
  }>();
  const resolved = typeof value === 'function' ? value(request) : value;
  return typeof resolved === 'string' ? resolved : undefined;
}
