import { BetterAuthPlugin } from 'better-auth';
import { APIError } from 'better-auth/api';

const USER_DISABLED_ERROR = {
  code: 'USER_DISABLED',
  message: 'User is disabled',
};
const USER_LOCKED_ERROR = {
  code: 'USER_LOCKED',
  message: 'User is locked',
};

export function authUserStatusPlugin(): BetterAuthPlugin {
  const authErrorURL = resolveAuthErrorURL();

  return {
    id: 'auth-user-status',
    schema: {
      user: {
        fields: {
          status: {
            type: 'string',
          },
          lockedUntil: {
            type: 'date',
            fieldName: 'locked_until',
          },
        },
      },
    },
    init: () => ({
      options: {
        ...(authErrorURL
          ? {
              onAPIError: {
                errorURL: authErrorURL,
              },
            }
          : {}),
        databaseHooks: {
          session: {
            create: {
              before: async (
                session: { userId: string },
                ctx: unknown,
              ) => {
                if (!session.userId || !isAuthUserStatusContext(ctx)) {
                  return;
                }

                await assertUserCanCreateSession(session.userId, ctx);
              },
            },
          },
        },
      },
    }),
  };
}

async function assertUserCanCreateSession(
  userId: string,
  ctx: AuthUserStatusContext,
) {
  const user = await ctx.context.internalAdapter.findUserById(userId);
  if (!isRecord(user)) {
    return;
  }

  if (user.status === 'disabled') {
    throwAuthStatusError(ctx, USER_DISABLED_ERROR);
  }

  if (user.status !== 'locked') {
    return;
  }

  const lockedUntil = normalizeTimestamp(user.lockedUntil);
  if (lockedUntil && new Date(lockedUntil).getTime() <= Date.now()) {
    await ctx.context.internalAdapter.updateUser(userId, {
      lockedUntil: null,
      status: 'active',
    });
    return;
  }

  throwAuthStatusError(ctx, {
    ...USER_LOCKED_ERROR,
    ...(lockedUntil ? { lockedUntil } : {}),
  });
}

function throwAuthStatusError(
  ctx: AuthUserStatusContext,
  error: {
    code: string;
    lockedUntil?: string | undefined;
    message: string;
  },
): never {
  const redirectURL = ctx.context.options?.onAPIError?.errorURL;
  if (
    isOAuthCallback(ctx.path) &&
    redirectURL &&
    typeof ctx.redirect === 'function'
  ) {
    const params = new URLSearchParams({
      error: error.code,
      error_description: error.message,
    });

    if (error.lockedUntil) {
      params.set('lockedUntil', error.lockedUntil);
    }

    throw ctx.redirect(`${redirectURL}?${params.toString()}`);
  }

  throw APIError.from('FORBIDDEN', error);
}

function isOAuthCallback(path?: string | undefined) {
  return path?.startsWith('/callback') || path?.startsWith('/oauth2/callback');
}

function resolveAuthErrorURL() {
  if (process.env.AUTH_ERROR_URL) {
    return process.env.AUTH_ERROR_URL;
  }

  const authOrigin = readOrigin(
    process.env.BETTER_AUTH_URL ?? process.env.AUTH_URL,
  );
  const trustedOrigins = (process.env.TRUSTED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const frontendOrigin =
    process.env.WEB_ORIGIN ??
    process.env.FRONTEND_ORIGIN ??
    trustedOrigins.find((origin) => origin !== authOrigin);

  if (!frontendOrigin) {
    return undefined;
  }

  return `${frontendOrigin.replace(/\/+$/, '')}/login`;
}

function readOrigin(url: string | undefined) {
  if (!url) {
    return undefined;
  }

  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

function normalizeTimestamp(value: unknown): string | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
  }

  if (typeof value !== 'string' || !value) {
    return undefined;
  }

  const time = new Date(value).getTime();
  return Number.isNaN(time) ? undefined : new Date(time).toISOString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function isAuthUserStatusContext(
  value: unknown,
): value is AuthUserStatusContext {
  if (!isRecord(value) || !isRecord(value.context)) {
    return false;
  }

  const internalAdapter = value.context.internalAdapter;

  return (
    isRecord(internalAdapter) &&
    typeof internalAdapter.findUserById === 'function' &&
    typeof internalAdapter.updateUser === 'function'
  );
}

type AuthUserStatusContext = {
  path?: string | undefined;
  redirect?: ((url: string) => unknown) | undefined;
  context: {
    baseURL: string;
    options?: {
      onAPIError?: {
        errorURL?: string | undefined;
      };
    };
    internalAdapter: {
      findUserById: (userId: string) => Promise<unknown>;
      updateUser: (
        userId: string,
        data: {
          lockedUntil: null;
          status: 'active';
        },
      ) => Promise<unknown>;
    };
  };
};
