import { Inject, Injectable, Optional } from '@nestjs/common';
import type {
  CacheProvider,
  CacheValue,
} from '../provider/cache-provider.interface';
import type {
  CacheGetOrSetOptions,
  CacheLoader,
  CacheServiceDefaults,
  CacheSetOptions,
} from './cache.types';

export const CACHE_PROVIDER = Symbol('CACHE_PROVIDER');
export const CACHE_SERVICE_DEFAULTS = Symbol('CACHE_SERVICE_DEFAULTS');

type CacheEnvelope<T extends CacheValue = CacheValue> =
  | {
      kind: 'null';
      __cacheEnvelope: true;
    }
  | {
      kind: 'value';
      __cacheEnvelope: true;
      value: T;
    };

type CacheLookupResult<T extends CacheValue> =
  | {
      hit: false;
    }
  | {
      hit: true;
      isNull: boolean;
      value: T | null;
    };

const NULL_CACHE_ENVELOPE: CacheEnvelope = {
  __cacheEnvelope: true,
  kind: 'null',
};

@Injectable()
export class CacheService {
  private readonly defaults: Required<CacheServiceDefaults>;
  private readonly inflight = new Map<string, Promise<CacheValue | null>>();

  constructor(
    @Inject(CACHE_PROVIDER) private readonly provider: CacheProvider,
    @Optional()
    @Inject(CACHE_SERVICE_DEFAULTS)
    defaults?: CacheServiceDefaults,
  ) {
    this.defaults = {
      ttl: defaults?.ttl ?? 300,
      nullTtl: defaults?.nullTtl ?? 30,
    };
  }

  async get<T extends CacheValue>(key: string): Promise<T | null> {
    const entry = await this.getEntry<T>(key);
    return entry.hit ? entry.value : null;
  }

  async set<T extends CacheValue>(
    key: string,
    value: T | null,
    options?: CacheSetOptions,
  ): Promise<void> {
    if (value === null) {
      await this.provider.set(key, NULL_CACHE_ENVELOPE, {
        ttl: this.resolveNullTtl(options),
      });
      return;
    }

    await this.provider.set(key, this.createValueEnvelope(value), {
      ttl: this.resolveTtl(options),
    });
  }

  async del(key: string): Promise<void> {
    await this.provider.del(key);
  }

  async delMany(keys: string[]): Promise<void> {
    if (keys.length === 0) {
      return;
    }

    if (this.provider.delMany) {
      await this.provider.delMany(keys);
      return;
    }

    await Promise.all(keys.map((key) => this.provider.del(key)));
  }

  async getOrSet<T extends CacheValue>(
    key: string,
    loader: CacheLoader<T>,
    options?: CacheGetOrSetOptions,
  ): Promise<T | null> {
    const cached = await this.getEntry<T>(key);

    if (cached.hit) {
      return cached.value;
    }

    const inflightTask = this.inflight.get(key);

    if (inflightTask) {
      return (await inflightTask) as T | null;
    }

    const task = this.loadAndCacheValue(key, loader, options).finally(() => {
      this.inflight.delete(key);
    });

    this.inflight.set(key, task);

    return (await task) as T | null;
  }

  private async loadAndCacheValue<T extends CacheValue>(
    key: string,
    loader: CacheLoader<T>,
    options?: CacheGetOrSetOptions,
  ): Promise<T | null> {
    const cached = await this.getEntry<T>(key);

    if (cached.hit) {
      return cached.value;
    }

    const loaded = await loader({ key });

    if (loaded === null) {
      if (options?.cacheNull !== false) {
        await this.set(key, null, options);
      }

      return null;
    }

    await this.set(key, loaded, options);
    return loaded;
  }

  private async getEntry<T extends CacheValue>(
    key: string,
  ): Promise<CacheLookupResult<T>> {
    const raw = await this.provider.get<CacheEnvelope<T> | T>(key);

    if (raw === null) {
      return {
        hit: false,
      };
    }

    if (!this.isCacheEnvelope<T>(raw)) {
      return {
        hit: true,
        isNull: false,
        value: raw,
      };
    }

    if (raw.kind === 'null') {
      return {
        hit: true,
        isNull: true,
        value: null,
      };
    }

    return {
      hit: true,
      isNull: false,
      value: raw.value,
    };
  }

  private createValueEnvelope<T extends CacheValue>(
    value: T,
  ): CacheEnvelope<T> {
    return {
      __cacheEnvelope: true,
      kind: 'value',
      value,
    };
  }

  private isCacheEnvelope<T extends CacheValue>(
    value: CacheEnvelope<T> | T,
  ): value is CacheEnvelope<T> {
    return (
      typeof value === 'object' &&
      value !== null &&
      '__cacheEnvelope' in value &&
      value.__cacheEnvelope === true &&
      'kind' in value
    );
  }

  private resolveTtl(options?: CacheSetOptions) {
    return options?.ttl ?? this.defaults.ttl;
  }

  private resolveNullTtl(options?: CacheSetOptions) {
    return options?.nullTtl ?? this.defaults.nullTtl;
  }
}
