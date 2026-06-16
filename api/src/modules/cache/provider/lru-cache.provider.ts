import { LRUCache } from 'lru-cache';
import type { CacheProvider, CacheValue } from './cache-provider.interface';

export interface LruCacheProviderOptions {
  max?: number;
  ttl?: number;
}

export class LruCacheProvider implements CacheProvider {
  private readonly cache: LRUCache<string, CacheValue>;

  constructor(options?: LruCacheProviderOptions) {
    this.cache = new LRUCache<string, CacheValue>({
      max: options?.max ?? 1000,
      ...(options?.ttl
        ? {
            ttl: options.ttl * 1000,
            ttlAutopurge: true,
          }
        : {}),
    });
  }

  async get<T extends CacheValue>(key: string): Promise<T | null> {
    const value = this.cache.get(key);
    return value === undefined ? null : (value as T);
  }

  async set<T extends CacheValue>(
    key: string,
    value: T,
    options?: {
      ttl?: number;
    },
  ): Promise<void> {
    this.cache.set(
      key,
      value,
      options?.ttl
        ? {
            ttl: options.ttl * 1000,
          }
        : {},
    );
  }

  async del(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async delMany(keys: string[]): Promise<void> {
    for (const key of keys) {
      this.cache.delete(key);
    }
  }
}
