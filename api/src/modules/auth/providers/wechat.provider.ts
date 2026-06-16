import type { SocialProviderEntry } from './type';

export function createWechatProvider(): SocialProviderEntry {
  const clientId = process.env.WECHAT_CLIENT_ID;
  const clientSecret = process.env.WECHAT_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return {};
  }

  return {
    wechat: {
      clientId,
      clientSecret,
      lang: getWechatLanguage(),
    },
  };
}

function getWechatLanguage() {
  const language = process.env.WECHAT_LANG;

  return language === 'en' ? 'en' : 'cn';
}
