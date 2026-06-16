import type { CacheService } from '../../cache/service/cache.service';
import type { BetterAuthOptions } from '../type';

type SecondaryStorageCacheService = Pick<CacheService, 'get' | 'set' | 'del'>;

export function createAuthSecondaryStorage(
  cacheService: SecondaryStorageCacheService,
): BetterAuthOptions['secondaryStorage'] | undefined {
  if (
    process.env.BETTER_AUTH_USE_SECONDARY_STORAGE?.trim().toLowerCase() !==
    'true'
  ) {
    return undefined;
  }

  return createCacheSecondaryStorage(cacheService);
}

export function createCacheSecondaryStorage(
  cacheService: SecondaryStorageCacheService,
  prefix = process.env.AUTH_SECONDARY_STORAGE_PREFIX ??
    'better-auth:secondary:',
): {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, ttl?: number) => Promise<void>;
  delete: (key: string) => Promise<void>;
} {
  const buildKey = (key: string) => `${prefix}${key}`;

  return {
    async get(key: string) {
      return cacheService.get<string>(buildKey(key));
    },
    async set(key: string, value: string, ttl?: number) {
      await cacheService.set(buildKey(key), value, ttl ? { ttl } : undefined);
    },
    async delete(key: string) {
      await cacheService.del(buildKey(key));
    },
  };
}
