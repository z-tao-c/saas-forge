import {
  RequestError,
  type HttpMethod,
  type RequestConfig,
  type RequestOptions,
} from './types';
import {
  buildUrl,
  createRequestBody,
  createRequestLogContext,
  mergeHeaders,
  parseResponseBody,
  redirectToLogin,
  resolveNetworkErrorDetail,
  resolveRequestErrorDetail,
  shouldSendJsonBody,
} from './utils';

const API_PREFIX = '/api';

export class RequestClient {
  private readonly config: Required<RequestConfig>;

  constructor(config: RequestConfig = {}) {
    this.config = {
      baseURL: config.baseURL ?? '',
      headers: config.headers ?? {},
      credentials: config.credentials ?? 'include',
      redirectToLogin: config.redirectToLogin ?? true,
    };
  }

  async get<TResponse>(
    url: string,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('GET', url, options);
  }

  async post<TResponse>(
    url: string,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('POST', url, options);
  }

  async put<TResponse>(
    url: string,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('PUT', url, options);
  }

  async patch<TResponse>(
    url: string,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('PATCH', url, options);
  }

  async delete<TResponse>(
    url: string,
    options?: RequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('DELETE', url, options);
  }

  async request<TResponse>(
    method: HttpMethod,
    url: string,
    options: RequestOptions = {},
  ): Promise<TResponse> {
    const {
      params,
      body: rawBody,
      headers: requestHeaders,
      ...fetchOptions
    } = options;

    const finalUrl = this.buildFullUrl(url, params);

    const headers = mergeHeaders(this.config.headers, requestHeaders);
    const body = createRequestBody(rawBody);

    if (shouldSendJsonBody(rawBody) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const requestInit: RequestInit = {
      ...fetchOptions,
      method,
      headers,
      credentials: fetchOptions.credentials ?? this.config.credentials,
      ...(body !== undefined ? { body } : {}),
    };

    let response: Response;
    try {
      response = await fetch(finalUrl, requestInit);
    } catch (error) {
      this.handleNetworkError({
        method,
        url: finalUrl,
        rawError: error,
      });
    }

    const parsedBody = await parseResponseBody(response);

    if (!response.ok) {
      this.handleHttpError({
        status: response.status,
        method,
        url: finalUrl,
        rawBody: parsedBody,
        response,
      });
    }

    return parsedBody as TResponse;
  }

  private buildFullUrl(
    url: string,
    params?: Record<string, string | number | boolean | null | undefined>,
  ): string {
    const input = this.config.baseURL ? `${this.config.baseURL}${url}` : url;
    return buildUrl(input, params);
  }

  private handleHttpError(params: {
    status: number;
    method: HttpMethod;
    url: string;
    rawBody: unknown;
    response: Response;
  }): never {
    const { appError, detail } = resolveRequestErrorDetail(params.rawBody);

    if (params.status === 401 && this.config.redirectToLogin) {
      redirectToLogin();
    }

    const requestError = new RequestError({
      status: params.status,
      method: params.method,
      url: params.url,
      appError,
      detail,
      response: params.response,
      rawBody: params.rawBody,
    });

    if (process.env.NODE_ENV !== 'production') {
      console.error(
        createRequestLogContext(params.method, params.url, params.status),
        {
          code: requestError.code,
          key: requestError.key,
          details: requestError.details,
          rawBody: params.rawBody,
        },
      );
    }

    throw requestError;
  }

  private handleNetworkError(params: {
    method: HttpMethod;
    url: string;
    rawError: unknown;
  }): never {
    const { appError, detail } = resolveNetworkErrorDetail();
    const requestError = new RequestError({
      status: 0,
      method: params.method,
      url: params.url,
      appError,
      detail,
      rawBody: params.rawError,
    });

    if (process.env.NODE_ENV !== 'production') {
      console.error(createRequestLogContext(params.method, params.url, 0), {
        code: requestError.code,
        key: requestError.key,
        rawError: params.rawError,
      });
    }

    throw requestError;
  }
}

export const requestClient = new RequestClient({
  baseURL: API_PREFIX,
  credentials: 'include',
  redirectToLogin: true,
});
