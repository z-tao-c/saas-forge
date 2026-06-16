import type {
  CacheProvider,
  CacheValue,
} from '../provider/cache-provider.interface';

export interface CacheModuleOptions {
  provider: CacheProvider;
  defaults?: CacheServiceDefaults;
}

export interface CacheServiceDefaults {
  ttl?: number;
  nullTtl?: number;
}

export interface CacheSetOptions {
  ttl?: number;
  nullTtl?: number;
}

export interface CacheGetOrSetOptions extends CacheSetOptions {
  cacheNull?: boolean;
}

export interface CacheLoaderContext {
  key: string;
}

export type CacheLoader<T extends CacheValue> = (
  context: CacheLoaderContext,
) => Promise<T | null>;
