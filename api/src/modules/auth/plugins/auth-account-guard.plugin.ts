import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from 'better-auth/api';

const FAILED_TO_UNLINK_LAST_ACCOUNT = {
  code: 'FAILED_TO_UNLINK_LAST_ACCOUNT',
  message: 'You cannot unlink your last account',
};
const UNAUTHORIZED = {
  code: 'UNAUTHORIZED',
  message: 'Unauthorized',
};

export function authAccountGuardPlugin() {
  return {
    id: 'auth-account-guard',
    hooks: {
      before: [
        {
          matcher: (ctx: { path?: string }) => ctx.path === '/unlink-account',
          handler: createAuthMiddleware(async (ctx) => {
            await preventUnlinkingLastLoginCredential(ctx);
          }),
        },
      ],
    },
  };
}

async function preventUnlinkingLastLoginCredential(ctx: {
  body?: unknown;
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
      findAccounts: (userId: string) => Promise<Array<AuthAccount>>;
    };
  };
}) {
  const body = isRecord(ctx.body) ? ctx.body : {};
  const providerId = typeof body.providerId === 'string' ? body.providerId : '';
  const accountId = typeof body.accountId === 'string' ? body.accountId : '';

  if (!providerId || providerId === 'credential') {
    return;
  }

  const session = await getSessionFromCtx(
    ctx as Parameters<typeof getSessionFromCtx>[0],
  );
  if (!session) {
    throw APIError.from('UNAUTHORIZED', UNAUTHORIZED);
  }

  const userId = session.user.id;
  const [accounts, user] = await Promise.all([
    ctx.context.internalAdapter.findAccounts(userId),
    ctx.context.adapter.findOne({
      model: 'user',
      where: [
        {
          value: userId,
          field: 'id',
        },
      ],
    }),
  ]);
  const accountToUnlink = accounts.find((account) =>
    accountId
      ? account.providerId === providerId && account.accountId === accountId
      : account.providerId === providerId,
  );

  if (!accountToUnlink) {
    return;
  }

  const remainingCredentials = countLoginCredentials(
    accounts.filter((account) => account.id !== accountToUnlink.id),
    user,
  );

  if (remainingCredentials === 0) {
    throw APIError.from('BAD_REQUEST', FAILED_TO_UNLINK_LAST_ACCOUNT);
  }
}

function countLoginCredentials(accounts: Array<AuthAccount>, user: unknown) {
  const hasPassword = accounts.some(
    (account) => account.providerId === 'credential' && !!account.password,
  );
  const socialProviderCount = new Set(
    accounts
      .filter((account) => account.providerId !== 'credential')
      .map((account) => account.providerId),
  ).size;
  const hasVerifiedPhoneNumber =
    isRecord(user) &&
    typeof user.phoneNumber === 'string' &&
    !!user.phoneNumber &&
    user.phoneNumberVerified === true;

  return (
    Number(hasPassword) + Number(hasVerifiedPhoneNumber) + socialProviderCount
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

type AuthAccount = {
  accountId?: string | null | undefined;
  id: string;
  password?: string | null | undefined;
  providerId: string;
};
