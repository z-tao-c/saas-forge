export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
  options?: {
    has?: (key: string) => boolean;
    t?: (
      key: string,
      params?: Record<string, unknown>,
      fallback?: string,
    ) => string;
  },
) {
  if (!error || typeof error !== 'object') {
    return fallback;
  }

  const translatedMessage = getTranslatedAuthErrorMessage(error, options);
  if (translatedMessage) {
    return translatedMessage;
  }

  if (
    'message' in error &&
    typeof error.message === 'string' &&
    error.message
  ) {
    return error.message;
  }

  if (
    'statusText' in error &&
    typeof error.statusText === 'string' &&
    error.statusText
  ) {
    return error.statusText;
  }

  if (
    'error' in error &&
    error.error &&
    typeof error.error === 'object' &&
    'message' in error.error &&
    typeof error.error.message === 'string'
  ) {
    return error.error.message;
  }

  return fallback;
}

function getTranslatedAuthErrorMessage(
  error: unknown,
  options?: {
    has?: (key: string) => boolean;
    t?: (
      key: string,
      params?: Record<string, unknown>,
      fallback?: string,
    ) => string;
  },
) {
  if (!options?.has || !options.t) {
    return undefined;
  }

  const code = readErrorCode(error);
  if (!code) {
    return undefined;
  }

  const key = `error.auth.${normalizeAuthErrorCode(code)}`;
  if (!options.has(key)) {
    return undefined;
  }

  return options.t(key, readErrorParams(error));
}

function readErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') {
    return undefined;
  }

  const data = error as Record<string, unknown>;
  if (typeof data.code === 'string' && data.code) {
    return data.code;
  }

  const nestedCode = readErrorCode(data.error);
  if (nestedCode) {
    return nestedCode;
  }

  if (typeof data.statusText === 'string' && data.statusText) {
    return data.statusText;
  }

  return undefined;
}

function readErrorParams(error: unknown): Record<string, unknown> | undefined {
  const lockedUntil = readNestedString(error, 'lockedUntil');
  if (!lockedUntil) {
    return undefined;
  }

  return {
    lockedUntil: formatErrorDateTime(lockedUntil),
  };
}

function readNestedString(
  value: unknown,
  field: string,
): string | undefined {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const data = value as Record<string, unknown>;
  if (typeof data[field] === 'string' && data[field]) {
    return data[field];
  }

  return readNestedString(data.error, field);
}

function formatErrorDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function normalizeAuthErrorCode(code: string) {
  return code
    .trim()
    .replace(/['’]/g, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}
