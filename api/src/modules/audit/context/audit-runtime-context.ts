import { AsyncLocalStorage } from 'node:async_hooks';
import type { CreateAuditLogInput } from '../types/audit.types';

export type AuditRuntimeContext = Partial<
  Pick<
    CreateAuditLogInput,
    'resourceId' | 'reason' | 'message' | 'metadata'
  >
>;

interface AuditRuntimeContextStore {
  context?: AuditRuntimeContext;
}

const auditRuntimeContextStorage =
  new AsyncLocalStorage<AuditRuntimeContextStore>();

export function runAuditRuntimeContext<T>(callback: () => T): T {
  return auditRuntimeContextStorage.run({}, callback);
}

export function setAuditRuntimeContext(context: AuditRuntimeContext) {
  addAuditRuntimeContext(context);
}

export function addAuditRuntimeContext(context: AuditRuntimeContext) {
  const store = auditRuntimeContextStorage.getStore();
  if (!store) return;

  store.context = mergeAuditRuntimeContext(store.context, context);
}

export function getAuditRuntimeContext(): AuditRuntimeContext | undefined {
  return auditRuntimeContextStorage.getStore()?.context;
}

export function removeAuditRuntimeMetadata(...keys: string[]) {
  const store = auditRuntimeContextStorage.getStore();

  if (!store?.context?.metadata) return;

  for (const key of keys) {
    delete store.context.metadata[key];
  }
}

function mergeAuditRuntimeContext(
  current: AuditRuntimeContext | undefined,
  next: AuditRuntimeContext,
): AuditRuntimeContext {
  const merged: AuditRuntimeContext = {
    ...current,
    ...next,
  };

  if (current?.metadata || next.metadata) {
    merged.metadata = {
      ...current?.metadata,
      ...next.metadata,
    };
  }

  return merged;
}
