import type { CacheProvider, CacheValue } from './cache-provider.interface';

export interface RedisCacheClient {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<unknown>;
  setEx?(key: string, seconds: number, value: string): Promise<unknown>;
  del(...keys: string[]): Promise<number>;
  unlink?(...keys: string[]): Promise<number>;
}

export interface RedisCacheProviderOptions {
  client: RedisCacheClient;
  keyPrefix?: string;
}

export class RedisCacheProvider implements CacheProvider {
  private readonly client: RedisCacheClient;
  private readonly keyPrefix: string;

  constructor(options: RedisCacheProviderOptions) {
    this.client = options.client;
    this.keyPrefix = options.keyPrefix ?? '';
  }

  async get<T extends CacheValue>(key: string): Promise<T | null> {
    const raw = await this.client.get(this.buildKey(key));

    if (raw === null) {
      return null;
    }

    return JSON.parse(raw) as T;
  }

  async set<T extends CacheValue>(
    key: string,
    value: T,
    options?: {
      ttl?: number;
    },
  ): Promise<void> {
    const targetKey = this.buildKey(key);
    const serializedValue = JSON.stringify(value);
    const ttl = options?.ttl;

    if (ttl && ttl > 0 && this.client.setEx) {
      await this.client.setEx(targetKey, ttl, serializedValue);
      return;
    }

    await this.client.set(targetKey, serializedValue);
  }

  async del(key: string): Promise<void> {
    await this.client.del(this.buildKey(key));
  }

  async delMany(keys: string[]): Promise<void> {
    if (keys.length === 0) {
      return;
    }

    const targetKeys = keys.map((key) => this.buildKey(key));

    if (this.client.unlink) {
      await this.client.unlink(...targetKeys);
      return;
    }

    await this.client.del(...targetKeys);
  }

  private buildKey(key: string) {
    return `${this.keyPrefix}${key}`;
  }
}
