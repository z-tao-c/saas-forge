export const LOCALES = ['en-US', 'zh-CN'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en-US';
export const LOCALE_STORAGE_KEY = 'saas-forge-locale';
export const LOCALE_COOKIE_KEY = 'saas-forge-locale';

export const localeLabels: Record<Locale, string> = {
  'en-US': 'English',
  'zh-CN': '简体中文',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && LOCALES.includes(value as Locale);
}
