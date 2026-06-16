import { createGithubProvider } from './github.provider';
import { createGoogleProvider } from './google.provider';
import { createWechatProvider } from './wechat.provider';
import type { SocialProviders } from './type';

export function buildSocialProviders(): SocialProviders {
  return {
    ...createGoogleProvider(),
    ...createGithubProvider(),
    ...createWechatProvider(),
  };
}
