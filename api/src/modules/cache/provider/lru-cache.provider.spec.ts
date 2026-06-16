import { LruCacheProvider } from './lru-cache.provider';

describe('LruCacheProvider', () => {
  it('returns null when a key is missing', async () => {
    const provider = new LruCacheProvider();

    await expect(provider.get('missing-key')).resolves.toBeNull();
  });

  it('stores and reads cached values', async () => {
    const provider = new LruCacheProvider();

    await provider.set('plugin:1', { enabled: true });

    await expect(provider.get('plugin:1')).resolves.toEqual({
      enabled: true,
    });
  });

  it('deletes a single key', async () => {
    const provider = new LruCacheProvider();

    await provider.set('plugin:1', 'cached');
    await provider.del('plugin:1');

    await expect(provider.get('plugin:1')).resolves.toBeNull();
  });

  it('deletes many keys', async () => {
    const provider = new LruCacheProvider();

    await provider.set('plugin:1', 'first');
    await provider.set('plugin:2', 'second');
    await provider.set('plugin:3', 'third');

    await provider.delMany(['plugin:1', 'plugin:2']);

    await expect(provider.get('plugin:1')).resolves.toBeNull();
    await expect(provider.get('plugin:2')).resolves.toBeNull();
    await expect(provider.get('plugin:3')).resolves.toBe('third');
  });

  it('accepts values written with a per-entry ttl', async () => {
    const provider = new LruCacheProvider();

    await provider.set('short-lived', 'value', { ttl: 1 });

    await expect(provider.get('short-lived')).resolves.toBe('value');
  });
});
