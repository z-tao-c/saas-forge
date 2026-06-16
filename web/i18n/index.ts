'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useCallback } from 'react';
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_KEY,
  LOCALE_STORAGE_KEY,
  type Locale,
  isLocale,
} from './config';

type TranslationParams = Record<string, unknown>;
type NextIntlParams = Record<string, string | number | Date>;

export function useI18n() {
  const localeValue = useLocale();
  const translate = useTranslations();
  const locale = isLocale(localeValue) ? localeValue : DEFAULT_LOCALE;

  const t = useCallback(
    (key: string, params?: TranslationParams, fallback?: string) => {
      if (!translate.has(key)) {
        return fallback ?? key;
      }

      return translate(key, normalizeParams(params));
    },
    [translate],
  );

  const has = useCallback((key: string) => translate.has(key), [translate]);

  const setLocale = useCallback((nextLocale: Locale) => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    writeLocaleCookie(nextLocale);
    document.documentElement.lang = nextLocale;
    document.documentElement.dataset.locale = nextLocale;
    window.location.reload();
  }, []);

  return {
    locale,
    setLocale,
    t,
    has,
  };
}

function writeLocaleCookie(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE_KEY}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
}

function normalizeParams(params?: TranslationParams): NextIntlParams | undefined {
  if (!params) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [
      key,
      normalizeParamValue(value),
    ]),
  );
}

function normalizeParamValue(value: unknown) {
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    value instanceof Date
  ) {
    return value;
  }

  return String(value ?? '');
}
