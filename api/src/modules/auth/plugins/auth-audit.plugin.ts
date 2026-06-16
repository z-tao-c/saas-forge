import type { EventEmitter2 } from '@nestjs/event-emitter';
import {
  AUDIT_ACTION_CONFIG,
  type AuditAction,
  AuditActions,
  AuditActorTypes,
} from '@saas-forge/contracts';
import type {
  BetterAuthOptions,
  BetterAuthPlugin,
  GenericEndpointContext,
} from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { AppEvents } from '../../../common/events/app-events';
import { getRequestContext } from '../../../common/context/request-context';
import {
  hashPhoneNumber,
  maskPhoneNumber,
} from '../../../common/utils/sensitive-utils';
import type { AuditLogService } from '../../audit/services/audit-log.service';

export function authAuditPlugin(
  auditLogService: AuditLogService,
  eventEmitter: EventEmitter2,
): BetterAuthPlugin {
  return {
    id: 'auth-audit',
    init: () => ({
      options: {
        databaseHooks: createAuthAuditDatabaseHooks(
          eventEmitter,
          auditLogService,
        ),
      },
    }),
    hooks: {
      before: [
        {
          matcher: (ctx) => ctx.path?.startsWith('/sign-out') ?? false,
          handler: createAuthMiddleware(async (ctx) => await logoutBefore(ctx)),
        },
      ],
      after: [
        {
          matcher: (ctx) => ctx.path?.startsWith('/sign-out') ?? false,
          handler: createAuthMiddleware(
            async (ctx) => await logoutAfter(ctx, auditLogService),
          ),
        },
        {
          matcher: (ctx) =>
            ctx.path?.startsWith('/phone-number/verify') ?? false,
          handler: createAuthMiddleware(
            async (ctx) => await phoneNumberVerify(ctx, auditLogService),
          ),
        },
        {
          matcher: (ctx) => ctx.path?.startsWith('/reset-password') ?? false,
          handler: createAuthMiddleware(
            async (ctx) => await resetPassword(ctx, auditLogService),
          ),
        },
        {
          matcher: (ctx) =>
            ctx.path?.startsWith('/phone-number/reset-password') ?? false,
          handler: createAuthMiddleware(
            async (ctx) =>
              await resetPasswordByPhoneNumber(ctx, auditLogService),
          ),
        },
      ],
    },
  };
}

function createAuthAuditDatabaseHooks(
  eventEmitter: EventEmitter2,
  auditLogService: AuditLogService,
): BetterAuthOptions['databaseHooks'] {
  return {
    user: {
      create: {
        after: async (user, ctx) => {
          const provider = resolveRegisterProvider(ctx);
          const userId = user.id;
          const baseAuditLogInput = createBaseAuditLogInput({
            action: AuditActions.AUTH.REGISTER,
            actorId: userId,
            resourceId: userId,
            ctx,
          });
          await auditLogService.log({
            ...baseAuditLogInput,
            outcome: 'success',
            metadata: {
              provider,
            },
          });
          eventEmitter.emit(AppEvents.AUTH.USER_CREATED, {
            userId,
            traceId: baseAuditLogInput.traceId,
          });
        },
      },
    },
    session: {
      create: {
        after: async (session, ctx) => {
          const provider = resolveRegisterProvider(ctx);
          const userId = session.userId;
          const baseAuditLogInput = createBaseAuditLogInput({
            action: AuditActions.AUTH.LOGIN,
            actorId: userId,
            resourceId: userId,
            ctx,
          });
          await auditLogService.log({
            ...baseAuditLogInput,
            outcome: 'success',
            metadata: {
              provider,
            },
          });
        },
      },
    },
  };
}

async function logoutBefore(ctx: GenericEndpointContext) {
  const signedToken = ctx.getCookie('better-auth.session_token');
  const token = signedToken?.split('.')?.[0];
  const session = await ctx.context?.internalAdapter?.findSession(token ?? '');
  const userId = session?.user?.id;
  return {
    context: {
      ...ctx,
      body: {
        ...ctx.body,
        auditUserId: userId,
      },
    },
  };
}

async function logoutAfter(
  ctx: GenericEndpointContext,
  auditLogService: AuditLogService,
) {
  const userId =
    typeof ctx.body?.auditUserId === 'string'
      ? ctx.body.auditUserId
      : undefined;
  const baseAuditLogInput = createBaseAuditLogInput({
    action: AuditActions.AUTH.LOGOUT,
    actorId: userId,
    resourceId: userId,
    ctx,
  });
  if (ctx.context?.returned instanceof APIError) {
    const error: APIError = ctx.context?.returned;
    await auditLogService.log({
      ...baseAuditLogInput,
      outcome: 'failure',
      message: error.message,
    });
  } else {
    await auditLogService.log({
      ...baseAuditLogInput,
      outcome: 'success',
    });
  }
}

async function phoneNumberVerify(
  ctx: GenericEndpointContext,
  auditLogService: AuditLogService,
) {
  if (ctx.context?.returned instanceof APIError) {
    const phoneNumber = ctx.body?.phoneNumber;
    const error: APIError = ctx.context?.returned;
    const baseAuditLogInput = createBaseAuditLogInput({
      action: AuditActions.AUTH.OPT_VERIFY,
      ctx,
    });
    await auditLogService.log({
      ...baseAuditLogInput,
      outcome: 'failure',
      message: error.message,
      metadata: {
        phoneNumber: maskPhoneNumber(phoneNumber),
        phoneNumberHash: hashPhoneNumber(phoneNumber),
      },
    });
  }
}

async function resetPassword(
  ctx: GenericEndpointContext,
  auditLogService: AuditLogService,
) {
  const baseAuditLogInput = createBaseAuditLogInput({
    action: AuditActions.AUTH.RESET_PASSWORD,
    ctx,
  });

  if (ctx.context?.returned instanceof APIError) {
    const error: APIError = ctx.context?.returned;
    await auditLogService.log({
      ...baseAuditLogInput,
      outcome: 'failure',
      message: error.message,
      metadata: {
        provider: 'email',
      },
    });
  } else {
    await auditLogService.log({
      ...baseAuditLogInput,
      outcome: 'success',
      metadata: {
        provider: 'email',
      },
    });
  }
}

async function resetPasswordByPhoneNumber(
  ctx: GenericEndpointContext,
  auditLogService: AuditLogService,
) {
  const phoneNumber = ctx.body?.phoneNumber;
  const baseAuditLogInput = createBaseAuditLogInput({
    action: AuditActions.AUTH.RESET_PASSWORD,
    ctx,
  });

  if (ctx.context?.returned instanceof APIError) {
    const error: APIError = ctx.context?.returned;
    await auditLogService.log({
      ...baseAuditLogInput,
      outcome: 'failure',
      message: error.message,
      metadata: {
        provider: 'phone',
        phoneNumber: maskPhoneNumber(phoneNumber),
        phoneNumberHash: hashPhoneNumber(phoneNumber),
      },
    });
  } else {
    await auditLogService.log({
      ...baseAuditLogInput,
      outcome: 'success',
      metadata: {
        provider: 'phone',
        phoneNumber: maskPhoneNumber(phoneNumber),
        phoneNumberHash: hashPhoneNumber(phoneNumber),
      },
    });
  }
}

function createBaseAuditLogInput({
  action,
  actorId,
  resourceId,
  ctx,
}: {
  action: AuditAction;
  actorId?: string | undefined;
  resourceId?: string | undefined;
  ctx: GenericEndpointContext | null;
}) {
  const requestContext = getRequestContext();

  return {
    action,
    ...(actorId ? { actorId } : {}),
    actorType: AuditActorTypes.USER,
    ...(resourceId ? { resourceId } : {}),
    resourceType: AUDIT_ACTION_CONFIG[action].resourceType,
    traceId: requestContext?.traceId ?? getTraceIdFromContext(ctx),
    ipAddress: requestContext?.ipAddress ?? getIpFromContext(ctx),
    userAgent:
      requestContext?.userAgent ??
      ctx?.request?.headers?.get('user-agent') ??
      'unknown',
  };
}

function resolveRegisterProvider(ctx: GenericEndpointContext | null) {
  if (ctx?.params?.id) {
    return ctx.params.id;
  }

  const path = ctx?.path;

  if (
    path?.startsWith('/sign-up/email') ||
    path?.startsWith('/sign-in/email')
  ) {
    return 'email';
  }

  if (path?.startsWith('/phone-number/verify')) {
    return 'phone';
  }

  return 'unknown';
}

function getIpFromContext(ctx: GenericEndpointContext | null) {
  return (
    ctx?.request?.headers?.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    ctx?.request?.headers?.get('x-real-ip') ??
    'unknown'
  );
}

function getTraceIdFromContext(ctx: GenericEndpointContext | null) {
  const traceId =
    ctx?.request?.headers?.get('x-trace-id') ??
    ctx?.request?.headers?.get('x-request-id');

  return traceId?.trim() || undefined;
}
