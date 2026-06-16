import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContext {
  traceId: string;
  ipAddress: string;
  userAgent: string;
}

interface RequestContextStore {
  context: RequestContext;
}

const requestContextStorage = new AsyncLocalStorage<RequestContextStore>();

export function runRequestContext<T>(
  context: RequestContext,
  callback: () => T,
): T {
  return requestContextStorage.run({ context }, callback);
}

export function getRequestContext(): RequestContext | undefined {
  return requestContextStorage.getStore()?.context;
}

