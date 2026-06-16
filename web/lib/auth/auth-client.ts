import {
  createAuthClient,
  type AuthClient as BetterAuthClient,
} from 'better-auth/client';
import { emailOTPClient, phoneNumberClient } from 'better-auth/client/plugins';

const baseURL = resolveAuthBaseURL();

type AuthClientOptions = {
  baseURL?: string;
  plugins: [
    ReturnType<typeof emailOTPClient>,
    ReturnType<typeof phoneNumberClient>,
  ];
};

export const authClient: BetterAuthClient<AuthClientOptions> = createAuthClient(
  {
    ...(baseURL ? { baseURL } : {}),
    plugins: [emailOTPClient(), phoneNumberClient()],
  },
);

export type AuthClient = typeof authClient;

function resolveAuthBaseURL() {
  if (process.env.NEXT_PUBLIC_AUTH_URL) {
    return process.env.NEXT_PUBLIC_AUTH_URL;
  }

  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  return process.env.API_BASE_URL ?? 'http://localhost:4000';
}
