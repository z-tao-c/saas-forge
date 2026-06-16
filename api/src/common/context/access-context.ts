import { AsyncLocalStorage } from 'node:async_hooks';
import { HttpStatus } from '@nestjs/common';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import { throwAppError } from '../errors/app-error.exception';

export interface AccessContext {
  userId: string;
  userName?: string | undefined;
  maxRoleRank?: number | undefined;
  isSuperAdmin?: boolean | undefined;
}

export type PermissionAccessContext = AccessContext & {
  maxRoleRank: number;
  isSuperAdmin: boolean;
};

interface AccessContextStore {
  context?: AccessContext;
}

const accessContextStorage = new AsyncLocalStorage<AccessContextStore>();

export function runAccessContext<T>(callback: () => T): T {
  return accessContextStorage.run({}, callback);
}

export function setAccessContext(context: AccessContext) {
  const store = accessContextStorage.getStore();
  if (store) {
    store.context = context;
  }
}

export function mergeAccessContext(context: Partial<AccessContext>) {
  const store = accessContextStorage.getStore();

  if (store?.context) {
    store.context = {
      ...store.context,
      ...context,
    };
    return;
  }

  if (isBaseAccessContext(context)) {
    setAccessContext(context);
  }
}

export function getAccessContext(): AccessContext | undefined {
  return accessContextStorage.getStore()?.context;
}

export function getRequiredAccessContext(): PermissionAccessContext {
  const context = getAccessContext();

  if (
    !context ||
    typeof context.maxRoleRank !== 'number' ||
    typeof context.isSuperAdmin !== 'boolean'
  ) {
    throwAppError(HttpStatus.UNAUTHORIZED, ERROR_CODES.UNAUTHORIZED);
  }

  return context as PermissionAccessContext;
}

function isBaseAccessContext(
  context: Partial<AccessContext>,
): context is AccessContext {
  return typeof context.userId === 'string';
}
