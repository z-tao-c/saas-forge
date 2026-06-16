import {
  APIError,
  createAuthEndpoint,
  sensitiveSessionMiddleware,
} from 'better-auth/api';
import { z } from 'zod';

export function authPasswordPlugin() {
  return {
    id: 'auth-password',
    endpoints: {
      setPassword: createAuthEndpoint(
        '/set-password',
        {
          method: 'POST',
          body: z.object({
            newPassword: z.string(),
          }),
          use: [sensitiveSessionMiddleware],
        },
        async (ctx) => {
          const { newPassword } = ctx.body;
          const session = ctx.context.session;
          const minPasswordLength =
            ctx.context.password.config.minPasswordLength;
          const maxPasswordLength =
            ctx.context.password.config.maxPasswordLength;

          if (newPassword.length < minPasswordLength) {
            throwAuthError('PASSWORD_TOO_SHORT', 'Password is too short');
          }

          if (newPassword.length > maxPasswordLength) {
            throwAuthError('PASSWORD_TOO_LONG', 'Password is too long');
          }

          const account = (
            await ctx.context.internalAdapter.findAccounts(session.user.id)
          ).find(
            (account) =>
              account.providerId === 'credential' && account.password,
          );

          if (account) {
            throwAuthError('PASSWORD_ALREADY_SET', 'Password is already set');
          }

          const passwordHash = await ctx.context.password.hash(newPassword);
          await ctx.context.internalAdapter.linkAccount({
            userId: session.user.id,
            providerId: 'credential',
            accountId: session.user.id,
            password: passwordHash,
          });

          return ctx.json({ status: true });
        },
      ),
    },
  };
}

function throwAuthError(code: string, message: string): never {
  throw APIError.from('BAD_REQUEST', {
    code,
    message,
  });
}
