import { ERROR_CODES } from '@saas-forge/contracts';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { toPublicEmail } from '../../../common/utils/user-util';

export function publicEmailResponsePlugin() {
  return {
    id: 'public-email-response',
    hooks: {
      before: [
        {
          matcher: (ctx: { path?: string }) =>
            ctx.path === '/request-password-reset' ||
            ctx.path === '/phone-number/request-password-reset' ||
            ctx.path === '/phone-number/reset-password' ||
            ctx.path === '/email-otp/request-email-change' ||
            ctx.path === '/email-otp/change-email',
          handler: createAuthMiddleware(async (ctx) => {
            return handlePublicEmailRequest(ctx);
          }),
        },
      ],
      after: [
        {
          matcher: () => true,
          handler: createAuthMiddleware(async (ctx) => {
            const result = await sanitizeReturnedAuthResponse(
              ctx.context.returned,
            );

            if (!result.changed) {
              return;
            }

            return ctx.json(result.value as Record<string, any> | null);
          }),
        },
      ],
    },
  };
}

async function handlePublicEmailRequest(ctx: {
  path?: string;
  body?: unknown;
  json: (value: Record<string, any> | null) => unknown;
  context: {
    adapter: {
      findOne: (options: {
        model: string;
        where: Array<{
          value: string | number | boolean | string[] | Date | number[] | null;
          field: string;
        }>;
      }) => Promise<unknown>;
    };
    internalAdapter: {
      findUserByEmail: (
        email: string,
        options?: { includeAccounts: boolean },
      ) => Promise<unknown>;
      findVerificationValue: (identifier: string) => Promise<unknown>;
    };
  };
}) {
  const body = isRecord(ctx.body) ? ctx.body : {};

  if (
    ctx.path === '/email-otp/request-email-change' ||
    ctx.path === '/email-otp/change-email'
  ) {
    const newEmail = typeof body.newEmail === 'string' ? body.newEmail : '';

    if (isTempPasswordResetEmail(newEmail)) {
      throwEmailNotAllowed();
    }

    return;
  }

  if (ctx.path === '/request-password-reset') {
    const email = typeof body.email === 'string' ? body.email : '';

    if (isTempPasswordResetEmail(email)) {
      throwEmailNotAllowed();
    }

    const user = await ctx.context.internalAdapter.findUserByEmail(email);
    const userEmail = readUserEmail(user);

    if (isTempPasswordResetEmail(userEmail)) {
      throwEmailNotAllowed();
    }

    return;
  }

  if (ctx.path === '/phone-number/request-password-reset') {
    const user = await queryUserByPhoneNumber(ctx, body);

    if (user && isTempPasswordResetEmail(readUserEmail(user))) {
      throwEmailNotBounded();
    }

    return;
  }

  if (ctx.path === '/phone-number/reset-password') {
    const phoneNumber =
      typeof body.phoneNumber === 'string' ? body.phoneNumber : '';
    const otp = typeof body.otp === 'string' ? body.otp : '';

    const verification =
      await ctx.context.internalAdapter.findVerificationValue(
        `${phoneNumber}-request-password-reset`,
      );

    if (!isMatchingPhonePasswordResetOtp(verification, otp)) {
      return;
    }

    const user = await queryUserByPhoneNumber(ctx, body);

    if (user && isTempPasswordResetEmail(readUserEmail(user))) {
      throwEmailNotBounded();
    }
  }
}

async function queryUserByPhoneNumber(
  ctx: {
    context: {
      adapter: {
        findOne: (options: {
          model: string;
          where: Array<{
            value:
              | string
              | number
              | boolean
              | string[]
              | Date
              | number[]
              | null;
            field: string;
          }>;
        }) => Promise<unknown>;
      };
    };
  },
  body: Record<string, unknown>,
) {
  const phoneNumber =
    typeof body.phoneNumber === 'string' ? body.phoneNumber : '';

  return ctx.context.adapter.findOne({
    model: 'user',
    where: [
      {
        value: phoneNumber,
        field: 'phoneNumber',
      },
    ],
  });
}

async function sanitizeReturnedAuthResponse(returned: unknown): Promise<{
  value: unknown;
  changed: boolean;
}> {
  if (typeof Response !== 'undefined' && returned instanceof Response) {
    if (returned.status !== 200) {
      return { value: returned, changed: false };
    }

    return sanitizeAuthResponse(await returned.clone().json());
  }

  return sanitizeAuthResponse(returned);
}

function sanitizeAuthResponse(value: unknown): {
  value: unknown;
  changed: boolean;
} {
  if (Array.isArray(value)) {
    let changed = false;
    const nextValue = value.map((item) => {
      const result = sanitizeAuthResponse(item);
      changed ||= result.changed;
      return result.value;
    });

    return { value: changed ? nextValue : value, changed };
  }

  if (!isRecord(value)) {
    return { value, changed: false };
  }

  const userResult = sanitizeAuthUser(value.user);
  if (userResult.changed) {
    return {
      value: {
        ...value,
        user: userResult.value,
      },
      changed: true,
    };
  }

  return { value, changed: false };
}

function sanitizeAuthUser(value: unknown): {
  value: unknown;
  changed: boolean;
} {
  if (!isRecord(value) || typeof value.email !== 'string') {
    return { value, changed: false };
  }

  const email = toPublicEmail(value.email);
  if (email === value.email) {
    return { value, changed: false };
  }

  return {
    value: {
      ...value,
      email,
      emailVerified: false,
    },
    changed: true,
  };
}

function readUserEmail(value: unknown): string {
  if (!isRecord(value)) {
    return '';
  }

  if (typeof value.email === 'string') {
    return value.email;
  }

  return readUserEmail(value.user);
}

function isTempPasswordResetEmail(email: string) {
  return !!email && toPublicEmail(email) === '';
}

function isMatchingPhonePasswordResetOtp(
  verification: unknown,
  otp: string,
): boolean {
  if (!isRecord(verification) || typeof verification.value !== 'string') {
    return false;
  }

  if (
    verification.expiresAt instanceof Date &&
    verification.expiresAt.getTime() < Date.now()
  ) {
    return false;
  }

  const [otpValue] = verification.value.split(':');
  return !!otp && otp === otpValue;
}

function throwEmailNotAllowed(): never {
  throw APIError.from('BAD_REQUEST', {
    code: ERROR_CODES.EMAIL_NOT_ALLOWED.code,
    message: ERROR_CODES.EMAIL_NOT_ALLOWED.message,
  });
}

function throwEmailNotBounded(): never {
  throw APIError.from('BAD_REQUEST', {
    code: ERROR_CODES.EMAIL_NOT_BOUNDED.code,
    message: ERROR_CODES.EMAIL_NOT_BOUNDED.message,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}
