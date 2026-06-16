import type { SocialProviderEntry } from './type';

type GooglePrompt =
  | 'consent'
  | 'login'
  | 'none'
  | 'select_account'
  | 'select_account consent';

export function createGoogleProvider(): SocialProviderEntry {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return {};
  }

  return {
    google: {
      clientId,
      clientSecret,
      prompt: getGooglePrompt(),
    },
  };
}

function getGooglePrompt(): GooglePrompt {
  const prompt = process.env.GOOGLE_PROMPT;

  switch (prompt) {
    case 'consent':
    case 'login':
    case 'none':
    case 'select_account':
    case 'select_account consent':
      return prompt;
    default:
      return 'select_account';
  }
}
