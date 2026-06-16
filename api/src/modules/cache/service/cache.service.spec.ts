import { CacheService } from './cache.service';
import type {
  CacheProvider,
  CacheValue,
} from '../provider/cache-provider.interface';

describe('CacheService', () => {
  let provider: jest.Mocked<CacheProvider>;
  let service: CacheService;

  beforeEach(() => {
    provider = createProviderMock();
    service = new CacheService(provider, {
      ttl: 60,
      nullTtl: 5,
    });
  });

  it('returns null when the provider misses', async () => {
    provider.get.mockResolvedValue(null);

    await expect(service.get('missing-key')).resolves.toBeNull();
    expect(provider.get).toHaveBeenCalledWith('missing-key');
  });

  it('unwraps cached values and legacy raw values', async () => {
    provider.get
      .mockResolvedValueOnce({
        __cacheEnvelope: true,
        kind: 'value',
        value: { id: 'plugin-1' },
      } as CacheValue)
      .mockResolvedValueOnce('raw-value');

    await expect(service.get('enveloped-key')).resolves.toEqual({
      id: 'plugin-1',
    });
    await expect(service.get('legacy-key')).resolves.toBe('raw-value');
  });

  it('caches values with explicit ttl and nulls with explicit null ttl', async () => {
    await service.set('value-key', { enabled: true }, { ttl: 120 });
    await service.set('null-key', null, { nullTtl: 10 });

    expect(provider.set).toHaveBeenNthCalledWith(
      1,
      'value-key',
      {
        __cacheEnvelope: true,
        kind: 'value',
        value: { enabled: true },
      },
      { ttl: 120 },
    );
    expect(provider.set).toHaveBeenNthCalledWith(
      2,
      'null-key',
      {
        __cacheEnvelope: true,
        kind: 'null',
      },
      { ttl: 10 },
    );
  });

  it('uses default ttl values when set options are omitted', async () => {
    await service.set('value-key', 'value');
    await service.set('null-key', null);

    expect(provider.set).toHaveBeenNthCalledWith(
      1,
      'value-key',
      expect.any(Object),
      { ttl: 60 },
    );
    expect(provider.set).toHaveBeenNthCalledWith(
      2,
      'null-key',
      expect.any(Object),
      { ttl: 5 },
    );
  });

  it('deletes many keys with provider delMany when available', async () => {
    await service.delMany(['key-1', 'key-2']);

    expect(provider.delMany).toHaveBeenCalledWith(['key-1', 'key-2']);
    expect(provider.del).not.toHaveBeenCalled();
  });

  it('falls back to deleting keys individually when delMany is unavailable', async () => {
    delete provider.delMany;

    await service.delMany(['key-1', 'key-2']);

    expect(provider.del).toHaveBeenCalledTimes(2);
    expect(provider.del).toHaveBeenCalledWith('key-1');
    expect(provider.del).toHaveBeenCalledWith('key-2');
  });

  it('does not call the provider when deleting an empty key list', async () => {
    await service.delMany([]);

    expect(provider.delMany).not.toHaveBeenCalled();
    expect(provider.del).not.toHaveBeenCalled();
  });

  it('returns cached null without calling the loader', async () => {
    provider.get.mockResolvedValue({
      __cacheEnvelope: true,
      kind: 'null',
    } as CacheValue);
    const loader = jest.fn();

    await expect(service.getOrSet('null-key', loader)).resolves.toBeNull();
    expect(loader).not.toHaveBeenCalled();
  });

  it('loads and caches a missing value', async () => {
    provider.get.mockResolvedValue(null);
    const loader = jest.fn(async ({ key }: { key: string }) => ({
      loadedFrom: key,
    }));

    await expect(service.getOrSet('load-key', loader)).resolves.toEqual({
      loadedFrom: 'load-key',
    });
    expect(loader).toHaveBeenCalledWith({ key: 'load-key' });
    expect(provider.set).toHaveBeenCalledWith(
      'load-key',
      {
        __cacheEnvelope: true,
        kind: 'value',
        value: { loadedFrom: 'load-key' },
      },
      { ttl: 60 },
    );
  });

  it('caches loaded nulls unless cacheNull is disabled', async () => {
    provider.get.mockResolvedValue(null);

    await expect(
      service.getOrSet('null-key', async () => null, { nullTtl: 12 }),
    ).resolves.toBeNull();
    expect(provider.set).toHaveBeenCalledWith(
      'null-key',
      {
        __cacheEnvelope: true,
        kind: 'null',
      },
      { ttl: 12 },
    );

    provider.set.mockClear();
    await expect(
      service.getOrSet('skip-null-key', async () => null, {
        cacheNull: false,
      }),
    ).resolves.toBeNull();
    expect(provider.set).not.toHaveBeenCalled();
  });

  it('deduplicates concurrent loads for the same key', async () => {
    let resolveLoader: (value: CacheValue) => void = () => undefined;
    provider.get.mockResolvedValue(null);
    const loader = jest.fn(
      () =>
        new Promise<CacheValue>((resolve) => {
          resolveLoader = resolve;
        }),
    );

    const first = service.getOrSet('same-key', loader);
    const second = service.getOrSet('same-key', loader);

    await flushAsyncQueue();
    resolveLoader({ result: 'loaded-once' });

    await expect(Promise.all([first, second])).resolves.toEqual([
      { result: 'loaded-once' },
      { result: 'loaded-once' },
    ]);
    expect(loader).toHaveBeenCalledTimes(1);
    expect(provider.set).toHaveBeenCalledTimes(1);
  });

  it('does not deduplicate loads for different keys', async () => {
    provider.get.mockResolvedValue(null);
    const loader = jest.fn(async ({ key }: { key: string }) => key);

    await Promise.all([
      service.getOrSet('key-1', loader),
      service.getOrSet('key-2', loader),
    ]);

    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('clears inflight entries after loader rejection', async () => {
    provider.get.mockResolvedValue(null);
    const loader = jest
      .fn()
      .mockRejectedValueOnce(new Error('load failed'))
      .mockResolvedValueOnce('recovered');

    await expect(service.getOrSet('retry-key', loader)).rejects.toThrow(
      'load failed',
    );
    await expect(service.getOrSet('retry-key', loader)).resolves.toBe(
      'recovered',
    );
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('deletes a single key', async () => {
    await service.del('key-1');

    expect(provider.del).toHaveBeenCalledWith('key-1');
  });

  it('returns cached value without calling the loader', async () => {
    provider.get.mockResolvedValue({
      __cacheEnvelope: true,
      kind: 'value',
      value: { id: 'cached' },
    } as CacheValue);

    const loader = jest.fn();

    await expect(service.getOrSet('cached-key', loader)).resolves.toEqual({
      id: 'cached',
    });

    expect(loader).not.toHaveBeenCalled();
    expect(provider.set).not.toHaveBeenCalled();
  });

  it('uses explicit ttl when loading and caching a missing value', async () => {
    provider.get.mockResolvedValue(null);

    await service.getOrSet('load-key', async () => 'loaded', { ttl: 180 });

    expect(provider.set).toHaveBeenCalledWith(
      'load-key',
      {
        __cacheEnvelope: true,
        kind: 'value',
        value: 'loaded',
      },
      { ttl: 180 },
    );
  });
});

function createProviderMock(): jest.Mocked<CacheProvider> {
  return {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    delMany: jest.fn(),
  };
}

async function flushAsyncQueue() {
  for (let index = 0; index < 5; index += 1) {
    await Promise.resolve();
  }
}
