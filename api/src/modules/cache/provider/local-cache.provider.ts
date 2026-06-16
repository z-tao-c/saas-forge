import {
  LruCacheProvider,
  type LruCacheProviderOptions,
} from './lru-cache.provider';

export class LocalCacheProvider extends LruCacheProvider {
  constructor(options?: LruCacheProviderOptions) {
    super(options);
  }
}
