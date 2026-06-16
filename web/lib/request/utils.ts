import {
  ERROR_CODES,
  type AppError,
  type AppErrorArgs,
  type AppErrorDetail,
  type ErrorCodeValue,
} from '@saas-forge/contracts/error';
import type { ErrorResponseBody, HttpMethod } from './types';

export function buildUrl(
  input: string,
  params?: Record<string, string | number | boolean | null | undefined>,
): string {
  if (!params) {
    return input;
  }

  const url = new URL(input, getBaseOrigin());

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }
    url.searchParams.set(key, String(value));
  }

  return isAbsoluteUrl(input)
    ? url.toString()
    : `${url.pathname}${url.search}${url.hash}`;
}

export function mergeHeaders(
  ...headersList: Array<HeadersInit | undefined>
): Headers {
  const headers = new Headers();

  for (const item of headersList) {
    if (!item) {
      continue;
    }
    const current = new Headers(item);
    current.forEach((value, key) => {
      headers.set(key, value);
    });
  }

  return headers;
}

export function isJsonContentType(contentType: string | null): boolean {
  return (
    !!contentType && contentType.toLowerCase().includes('application/json')
  );
}

export async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type');

  if (isJsonContentType(contentType)) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    return await response.text();
  } catch {
    return null;
  }
}

export function shouldSendJsonBody(
  body: unknown,
): body is Record<string, unknown> | unknown[] {
  return (
    body !== undefined &&
    !(body instanceof FormData) &&
    !(body instanceof URLSearchParams)
  );
}

export function createRequestBody(body: unknown): BodyInit | undefined {
  if (body === undefined) {
    return undefined;
  }

  if (body instanceof FormData) {
    return body;
  }

  if (body instanceof URLSearchParams) {
    return body;
  }

  if (typeof body === 'string') {
    return body;
  }

  return JSON.stringify(body);
}

export function normalizeErrorResponseBody(
  rawBody: unknown,
): ErrorResponseBody | null {
  if (!rawBody || typeof rawBody !== 'object') {
    return null;
  }

  const data = rawBody as Record<string, unknown>;

  const code = typeof data.code === 'string' ? data.code : undefined;
  const key = typeof data.key === 'string' ? data.key : undefined;
  const message = typeof data.message === 'string' ? data.message : undefined;
  const args = isAppErrorArgs(data.args) ? data.args : undefined;
  const details = Array.isArray(data.details)
    ? (data.details as AppErrorDetail[])
    : undefined;

  if (!code) {
    return null;
  }

  return {
    code,
    ...(key ? { key } : {}),
    ...(message ? { message } : {}),
    ...(args ? { args } : {}),
    ...(details !== undefined ? { details } : {}),
  };
}

export function toServerAppError(rawBody: unknown): AppError | null {
  const serverError = normalizeErrorResponseBody(rawBody);

  if (!serverError?.code || !serverError.key || !serverError.message) {
    return null;
  }

  return {
    code: serverError.code as ErrorCodeValue,
    key: serverError.key,
    message: serverError.message,
    ...(serverError.args ? { args: serverError.args } : {}),
    ...(serverError.details !== undefined
      ? { details: serverError.details }
      : {}),
  };
}

export function resolveRequestErrorDetail(rawBody: unknown) {
  const appError = toServerAppError(rawBody) ?? ERROR_CODES.UNKNOWN_ERROR;

  return {
    appError,
    detail: appError,
  };
}

export function resolveNetworkErrorDetail() {
  const appError = ERROR_CODES.NETWORK_ERROR;

  return {
    appError,
    detail: appError,
  };
}

export function redirectToLogin() {
  if (typeof window === 'undefined') {
    return;
  }

  const loginUrl = new URL('/login', window.location.origin);
  const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (window.location.pathname !== loginUrl.pathname) {
    loginUrl.searchParams.set('redirectTo', currentPath);
  }

  window.location.assign(
    `${loginUrl.pathname}${loginUrl.search}${loginUrl.hash}`,
  );
}

export function isAbsoluteUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function getBaseOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }

  return 'http://localhost';
}

function isAppErrorArgs(value: unknown): value is AppErrorArgs {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function createRequestLogContext(
  method: HttpMethod,
  url: string,
  status: number,
) {
  return `[request] ${method} ${url} -> ${status}`;
}
