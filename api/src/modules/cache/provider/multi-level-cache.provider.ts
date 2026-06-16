import type { CacheProvider, CacheValue } from './cache-provider.interface';

export interface MultiLevelCacheProviderOptions {
  l1: CacheProvider;
  l2: CacheProvider;
  backfillTtl?: number;
}

export class MultiLevelCacheProvider implements CacheProvider {
  private readonly l1: CacheProvider;
  private readonly l2: CacheProvider;
  private readonly backfillTtl: number | undefined;

  constructor(options: MultiLevelCacheProviderOptions) {
    this.l1 = options.l1;
    this.l2 = options.l2;
    this.backfillTtl = options.backfillTtl;
  }

  async get<T extends CacheValue>(key: string): Promise<T | null> {
    const l1Value = await this.l1.get<T>(key);

    if (l1Value !== null) {
      return l1Value;
    }

    const l2Value = await this.l2.get<T>(key);

    if (l2Value === null) {
      return null;
    }

    await this.l1.set(
      key,
      l2Value,
      this.backfillTtl !== undefined
        ? {
            ttl: this.backfillTtl,
          }
        : undefined,
    );

    return l2Value;
  }

  async set<T extends CacheValue>(
    key: string,
    value: T,
    options?: {
      ttl?: number;
    },
  ): Promise<void> {
    await Promise.all([
      this.l1.set(key, value, options),
      this.l2.set(key, value, options),
    ]);
  }

  async del(key: string): Promise<void> {
    await Promise.all([this.l1.del(key), this.l2.del(key)]);
  }

  async delMany(keys: string[]): Promise<void> {
    await Promise.all([
      this.l1.delMany
        ? this.l1.delMany(keys)
        : Promise.all(keys.map((key) => this.l1.del(key))).then(
            () => undefined,
          ),
      this.l2.delMany
        ? this.l2.delMany(keys)
        : Promise.all(keys.map((key) => this.l2.del(key))).then(
            () => undefined,
          ),
    ]);
  }
}
