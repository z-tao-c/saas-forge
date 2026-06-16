'use client';

import type {
  AppError,
  AppErrorArgs,
  AppErrorDetail,
} from '@saas-forge/contracts/error';
import { useCallback } from 'react';
import { useI18n } from '@/i18n';

type I18nTranslate = (
  key: string,
  params?: Record<string, unknown>,
  fallback?: string,
) => string;

export function useApiError() {
  const { t } = useI18n();

  const formatApiError = useCallback((error: unknown, fallbackKey?: string) => {
    const fallback = fallbackKey
      ? t(fallbackKey)
      : t('error.system.unknown_error');
    const appError = readErrorLike(error);

    if (!appError) {
      return error instanceof Error && error.message ? error.message : fallback;
    }

    return formatAppErrorMessage(appError, { t, fallback });
  }, [t]);

  return {
    formatApiError,
  };
}

function formatAppErrorMessage(
  error: AppError,
  options: {
    t: I18nTranslate;
    fallback?: string;
  },
) {
  const message = options.t(
    error.key,
    error.args,
    options.fallback ?? error.message,
  );
  const details = error.details
    ?.map((detail) => formatAppErrorDetail(options.t, detail))
    .filter(Boolean);

  if (!details?.length) {
    return message;
  }

  return [message, ...details].join('\n');
}

function formatAppErrorDetail(t: I18nTranslate, detail: AppErrorDetail) {
  return t(detail.key, detail.args, detail.message);
}

function readErrorLike(error: unknown): AppError | undefined {
  if (!error || typeof error !== 'object') {
    return undefined;
  }

  const data = error as Record<string, unknown>;
  if (typeof data.code !== 'string' || typeof data.key !== 'string') {
    return undefined;
  }

  const message =
    typeof data.serverMessage === 'string'
      ? data.serverMessage
      : typeof data.message === 'string'
        ? data.message
        : undefined;

  if (!message) {
    return undefined;
  }

  const details = Array.isArray(data.details)
    ? (data.details as AppErrorDetail[])
    : undefined;
  const args = isAppErrorArgs(data.args) ? data.args : undefined;

  return {
    code: data.code as AppError['code'],
    key: data.key,
    message,
    ...(args ? { args } : {}),
    ...(details ? { details } : {}),
  };
}

function isAppErrorArgs(value: unknown): value is AppErrorArgs {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
