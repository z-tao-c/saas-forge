import type {
  AppError,
  AppErrorArgs,
  AppErrorDetail,
} from '@saas-forge/contracts/error';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestConfig {
  baseURL?: string;
  headers?: HeadersInit;
  credentials?: RequestCredentials;
  redirectToLogin?: boolean;
}

export interface RequestOptions extends Omit<
  RequestInit,
  'method' | 'body' | 'headers'
> {
  params?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
  headers?: HeadersInit;
}

export interface RequestErrorOptions {
  status: number;
  url: string;
  method: HttpMethod;
  appError: AppError;
  detail: AppError;
  response?: Response;
  rawBody?: unknown;
}

export interface ErrorResponseBody {
  code?: string;
  key?: string;
  message?: string;
  args?: AppErrorArgs;
  details?: AppErrorDetail[];
}

export class RequestError extends Error {
  override readonly name = 'RequestError';
  readonly status: number;
  readonly url: string;
  readonly method: HttpMethod;
  readonly code: AppError['code'];
  readonly args?: AppError['args'];
  readonly details?: AppError['details'];
  readonly key: string;
  readonly serverMessage: string;
  readonly rawBody?: unknown;
  readonly response?: Response | undefined;

  constructor(options: RequestErrorOptions) {
    super(options.detail.message);

    this.status = options.status;
    this.url = options.url;
    this.method = options.method;
    this.code = options.appError.code;
    if (options.appError.args !== undefined) {
      this.args = options.appError.args;
    }
    if (options.appError.details !== undefined) {
      this.details = options.appError.details;
    }
    this.key = options.detail.key;
    this.serverMessage = options.detail.message;
    this.rawBody = options.rawBody;
    this.response = options.response;
  }
}
