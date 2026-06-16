import { customSession } from 'better-auth/plugins';
import { toPublicEmail } from '../../../common/utils/user-util';

export function createCustomSessionPlugin() {
  return customSession(async ({ user, session }) => {
    const email = toPublicEmail(user.email);

    return {
      user: {
        ...user,
        email,
        emailVerified: email ? user.emailVerified : false,
      },
      session,
    };
  });
}
