import { betterAuth } from 'better-auth';
import { Pool } from 'pg';
import { LocalCacheProvider } from '../cache/provider/local-cache.provider';
import { CacheService } from '../cache/service/cache.service';
import { MailService } from '../notification/mail/mail.service';
import { SmsService } from '../notification/sms/sms.service';
import { AuthServerFactory } from './auth-server';
import type { AuditLogService } from '../audit/services/audit-log.service';
import type { EventEmitter2 } from '@nestjs/event-emitter';

jest.mock('better-auth', () => ({
  betterAuth: jest.fn((options: unknown) => ({
    options,
  })),
}));

jest.mock('better-auth/api', () => ({
  APIError: {
    from: jest.fn((_status: string, error: Record<string, unknown>) =>
      Object.assign(new Error(String(error.message)), error, {
        status: _status,
      }),
    ),
  },
  createAuthEndpoint: jest.fn(
    (path: string, options: unknown, handler: unknown) => ({
      path,
      options,
      handler,
    }),
  ),
  createAuthMiddleware: jest.fn((handler: unknown) => handler),
  getSessionFromCtx: jest.fn(async () => ({
    user: {
      id: 'user-1',
    },
  })),
  sensitiveSessionMiddleware: jest.fn(),
}));

jest.mock('better-auth/plugins', () => ({
  customSession: jest.fn((handler: unknown) => ({
    name: 'customSession',
    handler,
  })),
  emailOTP: jest.fn((options: unknown) => ({
    name: 'emailOTP',
    options,
  })),
  phoneNumber: jest.fn((options: unknown) => ({
    name: 'phoneNumber',
    options,
  })),
}));

jest.mock('pg', () => ({
  Pool: jest.fn((options: unknown) => ({
    options,
  })),
}));

jest.mock('uuid', () => ({
  v7: jest.fn(() => 'test-uuid'),
}));

const originalEnv = process.env;
const mockBetterAuth = jest.mocked(betterAuth);
const mockPool = jest.mocked(Pool);

describe('createAuth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      DATABASE_URL: 'postgresql://localhost/test',
      AUTH_PHONE_EMAIL_DOMAIN: 'phone.test',
    };
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;
    delete process.env.GITHUB_CLIENT_ID;
    delete process.env.GITHUB_CLIENT_SECRET;
    delete process.env.WECHAT_CLIENT_ID;
    delete process.env.WECHAT_CLIENT_SECRET;
    delete process.env.AUTH_ERROR_URL;
    delete process.env.AUTH_URL;
    delete process.env.BETTER_AUTH_URL;
    delete process.env.FRONTEND_ORIGIN;
    delete process.env.TRUSTED_ORIGINS;
    delete process.env.WEB_ORIGIN;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('uses better-auth default database secondary storage when secondary storage is not provided', () => {
    createAuthServerFactory().getAuthServer();

    expect(getBetterAuthOptions().secondaryStorage).toBeUndefined();
    expect(mockPool).toHaveBeenCalledWith({
      connectionString: 'postgresql://localhost/test',
    });
  });

  it('uses cache secondary storage when enabled', () => {
    process.env.BETTER_AUTH_USE_SECONDARY_STORAGE = 'true';

    createAuthServerFactory().getAuthServer();

    expect(getBetterAuthOptions().secondaryStorage).toBeDefined();
  });

  it('returns the same auth instance for the provider lifetime', () => {
    const factory = createAuthServerFactory();

    const first = factory.getAuthServer();
    const second = factory.getAuthServer();

    expect(second).toBe(first);
    expect(mockBetterAuth).toHaveBeenCalledTimes(1);
  });

  it('registers auth audit plugin and database hooks', () => {
    createAuthServerFactory().getAuthServer();

    expect(
      getBetterAuthOptions().plugins?.some(
        (plugin) => plugin.id === 'auth-audit',
      ),
    ).toBe(true);
    expect(getAuditPluginOptions().databaseHooks).toBeDefined();
  });

  it('registers auth user status plugin', () => {
    createAuthServerFactory().getAuthServer();

    expect(
      getBetterAuthOptions().plugins?.some(
        (plugin) => plugin.id === 'auth-user-status',
      ),
    ).toBe(true);
  });

  it('uses the frontend login page for user status OAuth errors', () => {
    process.env.TRUSTED_ORIGINS = 'http://localhost:3000,http://localhost:4000';
    process.env.BETTER_AUTH_URL = 'http://localhost:4000/api/auth';

    createAuthServerFactory().getAuthServer();

    expect(getUserStatusPluginOptions().onAPIError).toMatchObject({
      errorURL: 'http://localhost:3000/login',
    });
  });

  it('rejects login for disabled users', async () => {
    createAuthServerFactory().getAuthServer();

    const beforeHook = getUserStatusSessionCreateHook();

    await expect(
      beforeHook(
        {
          userId: 'user-1',
        },
        createUserStatusContext({
          user: {
            id: 'user-1',
            status: 'disabled',
          },
        }),
      ),
    ).rejects.toMatchObject({
      code: 'USER_DISABLED',
      message: 'User is disabled',
      status: 'FORBIDDEN',
    });
  });

  it('redirects OAuth login errors to the configured frontend error page', async () => {
    createAuthServerFactory().getAuthServer();

    const beforeHook = getUserStatusSessionCreateHook();
    const redirect = jest.fn((url: string) => ({ url }));

    await expect(
      beforeHook(
        {
          userId: 'user-1',
        },
        createUserStatusContext({
          path: '/callback/github',
          redirect,
          user: {
            id: 'user-1',
            status: 'disabled',
          },
        }),
      ),
    ).rejects.toMatchObject({
      url: 'http://localhost:3000/login?error=USER_DISABLED&error_description=User+is+disabled',
    });
  });

  it('rejects login for locked users and returns the unlock time', async () => {
    createAuthServerFactory().getAuthServer();

    const beforeHook = getUserStatusSessionCreateHook();
    const lockedUntil = '2030-01-01T00:00:00.000Z';

    await expect(
      beforeHook(
        {
          userId: 'user-1',
        },
        createUserStatusContext({
          user: {
            id: 'user-1',
            lockedUntil,
            status: 'locked',
          },
        }),
      ),
    ).rejects.toMatchObject({
      code: 'USER_LOCKED',
      lockedUntil,
      message: 'User is locked',
      status: 'FORBIDDEN',
    });
  });

  it('unlocks expired locked users before login', async () => {
    createAuthServerFactory().getAuthServer();

    const beforeHook = getUserStatusSessionCreateHook();
    const updateUser = jest.fn();

    await expect(
      beforeHook(
        {
          userId: 'user-1',
        },
        createUserStatusContext({
          updateUser,
          user: {
            id: 'user-1',
            lockedUntil: '2020-01-01T00:00:00.000Z',
            status: 'locked',
          },
        }),
      ),
    ).resolves.toBeUndefined();

    expect(updateUser).toHaveBeenCalledWith('user-1', {
      lockedUntil: null,
      status: 'active',
    });
  });

  it('hides temporary phone registration email values from auth sessions', async () => {
    createAuthServerFactory().getAuthServer();

    const customSessionPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.name === 'customSession',
    );

    if (!customSessionPlugin?.handler) {
      throw new Error('Expected custom session plugin handler');
    }

    const result = await customSessionPlugin.handler({
      user: {
        id: 'user-1',
        email: '+85260001000@phone.test',
        emailVerified: true,
      },
      session: {
        id: 'session-1',
      },
    });

    expect(result).toMatchObject({
      user: {
        email: '',
        emailVerified: false,
      },
      session: {
        id: 'session-1',
      },
    });
  });

  it('hides temporary phone registration email values from auth endpoint responses', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    if (!publicEmailPlugin?.hooks?.after[0]?.handler) {
      throw new Error('Expected public email response plugin handler');
    }

    const json = jest.fn((value: unknown) => value);
    const result = await publicEmailPlugin.hooks.after[0].handler({
      context: {
        returned: {
          token: 'token-1',
          user: {
            id: 'user-1',
            email: '+85260001000@phone.test',
            emailVerified: true,
          },
        },
      },
      json,
    });

    expect(json).toHaveBeenCalledWith({
      token: 'token-1',
      user: {
        id: 'user-1',
        email: '',
        emailVerified: false,
      },
    });
    expect(result).toMatchObject({
      user: {
        email: '',
        emailVerified: false,
      },
    });
  });

  it('keeps real email values in auth endpoint responses', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    if (!publicEmailPlugin?.hooks?.after[0]?.handler) {
      throw new Error('Expected public email response plugin handler');
    }

    const json = jest.fn((value: unknown) => value);
    const result = await publicEmailPlugin.hooks.after[0].handler({
      context: {
        returned: {
          user: {
            id: 'user-1',
            email: 'email.user@example.com',
            emailVerified: true,
          },
        },
      },
      json,
    });

    expect(json).not.toHaveBeenCalled();
    expect(result).toBeUndefined();
  });

  it('rejects unlinking a social account when it is the last login credential', async () => {
    createAuthServerFactory().getAuthServer();

    const accountGuardPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'auth-account-guard',
    );

    const beforeHook = accountGuardPlugin?.hooks?.before[0];

    if (!beforeHook?.handler || !beforeHook.matcher) {
      throw new Error('Expected account guard plugin handler');
    }

    expect(
      beforeHook.matcher({
        path: '/unlink-account',
      }),
    ).toBe(true);

    await expect(
      beforeHook.handler({
        path: '/unlink-account',
        body: {
          providerId: 'github',
        },
        context: {
          internalAdapter: {
            findAccounts: jest.fn(async () => [
              {
                id: 'account-1',
                providerId: 'github',
                accountId: 'github-user-1',
              },
            ]),
          },
          adapter: {
            findOne: jest.fn(async () => ({
              id: 'user-1',
              phoneNumber: null,
              phoneNumberVerified: false,
            })),
          },
        },
      }),
    ).rejects.toMatchObject({
      code: 'FAILED_TO_UNLINK_LAST_ACCOUNT',
      message: 'You cannot unlink your last account',
    });
  });

  it('allows unlinking a social account when another login credential remains', async () => {
    createAuthServerFactory().getAuthServer();

    const accountGuardPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'auth-account-guard',
    );

    const beforeHook = accountGuardPlugin?.hooks?.before[0];

    if (!beforeHook?.handler) {
      throw new Error('Expected account guard plugin handler');
    }

    await expect(
      beforeHook.handler({
        path: '/unlink-account',
        body: {
          providerId: 'github',
        },
        context: {
          internalAdapter: {
            findAccounts: jest.fn(async () => [
              {
                id: 'account-1',
                providerId: 'github',
                accountId: 'github-user-1',
              },
              {
                id: 'account-2',
                providerId: 'credential',
                accountId: 'user-1',
                password: 'hashed-password',
              },
            ]),
          },
          adapter: {
            findOne: jest.fn(async () => ({
              id: 'user-1',
              phoneNumber: null,
              phoneNumberVerified: false,
            })),
          },
        },
      }),
    ).resolves.toBeUndefined();
  });

  it('rejects password reset requests for temporary phone email values', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    if (
      !publicEmailPlugin?.hooks?.before[0]?.handler ||
      !publicEmailPlugin.hooks.before[0].matcher
    ) {
      throw new Error('Expected public email response plugin handler');
    }

    await expect(
      publicEmailPlugin.hooks.before[0].handler({
        path: '/request-password-reset',
        body: {
          email: '+85260001000@phone.test',
        },
        context: {
          internalAdapter: {
            findUserByEmail: jest.fn(),
          },
          adapter: {
            findOne: jest.fn(),
          },
        },
      }),
    ).rejects.toMatchObject({
      code: 'EMAIL_NOT_ALLOWED',
      message: 'Email is not allowed',
    });
  });

  it('rejects email OTP email changes to temporary phone email values', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    const beforeHook = publicEmailPlugin?.hooks?.before[0];

    if (!beforeHook?.handler || !beforeHook.matcher) {
      throw new Error('Expected public email response plugin handler');
    }

    expect(
      beforeHook.matcher({
        path: '/email-otp/request-email-change',
      }),
    ).toBe(true);
    expect(
      beforeHook.matcher({
        path: '/email-otp/change-email',
      }),
    ).toBe(true);

    for (const path of [
      '/email-otp/request-email-change',
      '/email-otp/change-email',
    ]) {
      await expect(
        beforeHook.handler({
          path,
          body: {
            newEmail: '+85260001000@phone.test',
          },
          context: {
            internalAdapter: {
              findUserByEmail: jest.fn(),
              findVerificationValue: jest.fn(),
            },
            adapter: {
              findOne: jest.fn(),
            },
          },
        }),
      ).rejects.toMatchObject({
        code: 'EMAIL_NOT_ALLOWED',
        message: 'Email is not allowed',
      });
    }
  });

  it('rejects phone reset OTP requests for users without bound email', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    const beforeHook = publicEmailPlugin?.hooks?.before[0];

    if (!beforeHook?.handler || !beforeHook.matcher) {
      throw new Error('Expected public email response plugin handler');
    }

    expect(
      beforeHook.matcher({
        path: '/phone-number/request-password-reset',
      }),
    ).toBe(true);

    const findOne = jest.fn(async () => ({
      id: 'user-1',
      email: '+85260001000@phone.test',
    }));
    await expect(
      beforeHook.handler({
        path: '/phone-number/request-password-reset',
        body: {
          phoneNumber: '+85260001000',
        },
        context: {
          internalAdapter: {
            findUserByEmail: jest.fn(),
            findVerificationValue: jest.fn(),
          },
          adapter: {
            findOne,
          },
        },
        json: jest.fn(),
      }),
    ).rejects.toMatchObject({
      code: 'EMAIL_NOT_BOUNDED',
      message: 'Email not bounded',
    });

    expect(findOne).toHaveBeenCalledWith({
      model: 'user',
      where: [
        {
          value: '+85260001000',
          field: 'phoneNumber',
        },
      ],
    });
  });

  it('does not reveal email binding when phone reset OTP is invalid', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    const beforeHook = publicEmailPlugin?.hooks?.before[0];

    if (!beforeHook?.handler || !beforeHook.matcher) {
      throw new Error('Expected public email response plugin handler');
    }

    await expect(
      beforeHook.handler({
        path: '/phone-number/reset-password',
        body: {
          phoneNumber: '+85260001000',
          otp: '000000',
        },
        context: {
          internalAdapter: {
            findUserByEmail: jest.fn(),
            findVerificationValue: jest.fn(async () => ({
              value: '123456:0',
              expiresAt: new Date(Date.now() + 60_000),
            })),
          },
          adapter: {
            findOne: jest.fn(async () => ({
              id: 'user-1',
              email: '+85260001000@phone.test',
            })),
          },
        },
      }),
    ).resolves.toBeUndefined();
  });

  it('rejects phone password reset after OTP verification for users without bound email', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    const beforeHook = publicEmailPlugin?.hooks?.before[0];

    if (!beforeHook?.handler || !beforeHook.matcher) {
      throw new Error('Expected public email response plugin handler');
    }

    await expect(
      beforeHook.handler({
        path: '/phone-number/reset-password',
        body: {
          phoneNumber: '+85260001000',
          otp: '123456',
        },
        context: {
          internalAdapter: {
            findUserByEmail: jest.fn(),
            findVerificationValue: jest.fn(async () => ({
              value: '123456:0',
              expiresAt: new Date(Date.now() + 60_000),
            })),
          },
          adapter: {
            findOne: jest.fn(async () => ({
              id: 'user-1',
              email: '+85260001000@phone.test',
            })),
          },
        },
      }),
    ).rejects.toMatchObject({
      code: 'EMAIL_NOT_BOUNDED',
      message: 'Email not bounded',
    });
  });

  it('allows phone password reset requests for users with bound email', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    if (!publicEmailPlugin?.hooks?.before[0]?.handler) {
      throw new Error('Expected public email response plugin handler');
    }

    await expect(
      publicEmailPlugin.hooks.before[0].handler({
        path: '/phone-number/reset-password',
        body: {
          phoneNumber: '+85260001000',
          otp: '123456',
        },
        context: {
          internalAdapter: {
            findUserByEmail: jest.fn(),
            findVerificationValue: jest.fn(async () => ({
              value: '123456:0',
              expiresAt: new Date(Date.now() + 60_000),
            })),
          },
          adapter: {
            findOne: jest.fn(async () => ({
              id: 'user-1',
              email: 'email.user@example.com',
            })),
          },
        },
      }),
    ).resolves.toBeUndefined();
  });

  it('allows password reset requests for real email values', async () => {
    createAuthServerFactory().getAuthServer();

    const publicEmailPlugin = getBetterAuthOptions().plugins?.find(
      (plugin) => plugin.id === 'public-email-response',
    );

    if (!publicEmailPlugin?.hooks?.before[0]?.handler) {
      throw new Error('Expected public email response plugin handler');
    }

    await expect(
      publicEmailPlugin.hooks.before[0].handler({
        path: '/request-password-reset',
        body: {
          email: 'email.user@example.com',
        },
        context: {
          internalAdapter: {
            findUserByEmail: jest.fn(async () => ({
              user: {
                id: 'user-1',
                email: 'email.user@example.com',
              },
            })),
          },
          adapter: {
            findOne: jest.fn(),
          },
        },
      }),
    ).resolves.toBeUndefined();
  });
});

function getBetterAuthOptions() {
  const options = mockBetterAuth.mock.calls[0]?.[0];

  if (!options || typeof options !== 'object') {
    throw new Error('Expected betterAuth to receive options');
  }

  return options as {
    plugins?: Array<{
      id?: string;
      name?: string;
      handler?: (session: unknown) => Promise<unknown>;
      hooks?: {
        before: Array<{
          matcher?: (context: { path?: string }) => boolean;
          handler?: (context: unknown) => Promise<unknown>;
        }>;
        after: Array<{
          handler?: (context: unknown) => Promise<unknown>;
        }>;
      };
      options?: unknown;
      init?: () => {
        options?: {
          onAPIError?: {
            errorURL?: string;
          };
          databaseHooks?: {
            session?: {
              create?: {
                before?: (
                  session: unknown,
                  context?: unknown,
                ) => Promise<unknown>;
              };
            };
          };
        };
      };
    }>;
    databaseHooks?: unknown;
    secondaryStorage?: {
      get: (key: string) => Promise<string | null>;
      set: (key: string, value: string, ttl?: number) => Promise<void>;
      delete: (key: string) => Promise<void>;
    };
  };
}

function getAuditPluginOptions() {
  const plugin = getBetterAuthOptions().plugins?.find(
    (item) => item.id === 'auth-audit',
  );
  const options = plugin?.init?.().options;

  if (!options) {
    throw new Error('Expected auth audit plugin options');
  }

  return options;
}

function getUserStatusSessionCreateHook() {
  const beforeHook = getUserStatusPluginOptions().databaseHooks?.session?.create
    ?.before;

  if (!beforeHook) {
    throw new Error('Expected auth user status session create hook');
  }

  return beforeHook;
}

function getUserStatusPluginOptions() {
  const plugin = getBetterAuthOptions().plugins?.find(
    (item) => item.id === 'auth-user-status',
  );
  const options = plugin?.init?.().options;

  if (!options) {
    throw new Error('Expected auth user status plugin options');
  }

  return options;
}

function createUserStatusContext({
  path = '/sign-in/email',
  redirect = jest.fn(),
  updateUser = jest.fn(),
  user,
}: {
  path?: string;
  redirect?: jest.Mock;
  updateUser?: jest.Mock;
  user: unknown;
}) {
  return {
    context: {
      baseURL: 'http://localhost:4000',
      internalAdapter: {
        findUserById: jest.fn(async () => user),
        updateUser,
      },
      options: {
        onAPIError: {
          errorURL: 'http://localhost:3000/login',
        },
      },
    },
    path,
    redirect,
  };
}

function createAuthServerFactory() {
  return new AuthServerFactory(
    new CacheService(new LocalCacheProvider(), {
      ttl: 60,
      nullTtl: 5,
    }),
    createMailServiceMock(),
    createSmsServiceMock(),
    createEventEmitterMock(),
    createAuditLogServiceMock(),
  );
}

function createMailServiceMock(): MailService {
  return new MailService({
    send: jest.fn(),
  });
}

function createSmsServiceMock(): SmsService {
  return new SmsService({
    send: jest.fn(),
  });
}

function createEventEmitterMock(): EventEmitter2 {
  return {
    emit: jest.fn(),
  } as unknown as EventEmitter2;
}

function createAuditLogServiceMock(): AuditLogService {
  return {
    log: jest.fn(),
  } as unknown as AuditLogService;
}
