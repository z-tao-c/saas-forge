import type { CacheProvider } from './cache-provider.interface';
import { MultiLevelCacheProvider } from './multi-level-cache.provider';

describe('MultiLevelCacheProvider', () => {
  let l1: jest.Mocked<CacheProvider>;
  let l2: jest.Mocked<CacheProvider>;
  let provider: MultiLevelCacheProvider;

  beforeEach(() => {
    l1 = createProviderMock();
    l2 = createProviderMock();
    provider = new MultiLevelCacheProvider({
      l1,
      l2,
      backfillTtl: 15,
    });
  });

  it('returns l1 values without reading l2', async () => {
    l1.get.mockResolvedValue({ source: 'l1' });

    await expect(provider.get('plugin:1')).resolves.toEqual({
      source: 'l1',
    });
    expect(l2.get).not.toHaveBeenCalled();
  });

  it('returns null when both levels miss', async () => {
    l1.get.mockResolvedValue(null);
    l2.get.mockResolvedValue(null);

    await expect(provider.get('plugin:1')).resolves.toBeNull();
    expect(l1.set).not.toHaveBeenCalled();
  });

  it('backfills l1 when l2 hits', async () => {
    l1.get.mockResolvedValue(null);
    l2.get.mockResolvedValue({ source: 'l2' });

    await expect(provider.get('plugin:1')).resolves.toEqual({
      source: 'l2',
    });
    expect(l1.set).toHaveBeenCalledWith(
      'plugin:1',
      { source: 'l2' },
      { ttl: 15 },
    );
  });

  it('backfills l1 without ttl when backfill ttl is omitted', async () => {
    provider = new MultiLevelCacheProvider({
      l1,
      l2,
    });
    l1.get.mockResolvedValue(null);
    l2.get.mockResolvedValue('cached');

    await expect(provider.get('plugin:1')).resolves.toBe('cached');
    expect(l1.set).toHaveBeenCalledWith('plugin:1', 'cached', undefined);
  });

  it('writes values to both levels', async () => {
    await provider.set('plugin:1', { enabled: true }, { ttl: 60 });

    expect(l1.set).toHaveBeenCalledWith(
      'plugin:1',
      { enabled: true },
      { ttl: 60 },
    );
    expect(l2.set).toHaveBeenCalledWith(
      'plugin:1',
      { enabled: true },
      { ttl: 60 },
    );
  });

  it('deletes a key from both levels', async () => {
    await provider.del('plugin:1');

    expect(l1.del).toHaveBeenCalledWith('plugin:1');
    expect(l2.del).toHaveBeenCalledWith('plugin:1');
  });

  it('deletes many keys with delMany when available', async () => {
    await provider.delMany(['plugin:1', 'plugin:2']);

    expect(l1.delMany).toHaveBeenCalledWith(['plugin:1', 'plugin:2']);
    expect(l2.delMany).toHaveBeenCalledWith(['plugin:1', 'plugin:2']);
    expect(l1.del).not.toHaveBeenCalled();
    expect(l2.del).not.toHaveBeenCalled();
  });

  it('falls back to deleting keys individually when delMany is unavailable', async () => {
    delete l1.delMany;
    delete l2.delMany;

    await provider.delMany(['plugin:1', 'plugin:2']);

    expect(l1.del).toHaveBeenCalledWith('plugin:1');
    expect(l1.del).toHaveBeenCalledWith('plugin:2');
    expect(l2.del).toHaveBeenCalledWith('plugin:1');
    expect(l2.del).toHaveBeenCalledWith('plugin:2');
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
