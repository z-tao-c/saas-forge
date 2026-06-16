export type CacheValue =
  | string
  | number
  | boolean
  | Record<string, unknown>
  | unknown[];

export interface CacheProvider {
  get<T extends CacheValue>(key: string): Promise<T | null>;

  set<T extends CacheValue>(
    key: string,
    value: T,
    options?: {
      ttl?: number;
    },
  ): Promise<void>;

  del(key: string): Promise<void>;

  delMany?(keys: string[]): Promise<void>;
}
