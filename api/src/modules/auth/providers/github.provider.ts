import type { SocialProviderEntry } from './type';

export function createGithubProvider(): SocialProviderEntry {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return {};
  }

  return {
    github: {
      clientId,
      clientSecret,
    },
  };
}
