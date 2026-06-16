import { RedisCacheProvider, type RedisCacheClient } from './redis-cache.provider';

describe('RedisCacheProvider', () => {
  let client: jest.Mocked<RedisCacheClient>;
  let provider: RedisCacheProvider;

  beforeEach(() => {
    client = createRedisClientMock();
    provider = new RedisCacheProvider({
      client,
      keyPrefix: 'cache:',
    });
  });

  it('returns null when redis misses', async () => {
    client.get.mockResolvedValue(null);

    await expect(provider.get('plugin:1')).resolves.toBeNull();
    expect(client.get).toHaveBeenCalledWith('cache:plugin:1');
  });

  it('parses cached json values', async () => {
    client.get.mockResolvedValue(JSON.stringify({ enabled: true }));

    await expect(provider.get('plugin:1')).resolves.toEqual({
      enabled: true,
    });
  });

  it('writes values with setEx when ttl is provided', async () => {
    await provider.set('plugin:1', { enabled: true }, { ttl: 30 });

    expect(client.setEx).toHaveBeenCalledWith(
      'cache:plugin:1',
      30,
      JSON.stringify({ enabled: true }),
    );
    expect(client.set).not.toHaveBeenCalled();
  });

  it('falls back to set when ttl is omitted', async () => {
    await provider.set('plugin:1', ['read', 'write']);

    expect(client.set).toHaveBeenCalledWith(
      'cache:plugin:1',
      JSON.stringify(['read', 'write']),
    );
    expect(client.setEx).not.toHaveBeenCalled();
  });

  it('falls back to set when setEx is unavailable', async () => {
    delete client.setEx;

    await provider.set('plugin:1', 'value', { ttl: 30 });

    expect(client.set).toHaveBeenCalledWith(
      'cache:plugin:1',
      JSON.stringify('value'),
    );
  });

  it('deletes a single prefixed key', async () => {
    await provider.del('plugin:1');

    expect(client.del).toHaveBeenCalledWith('cache:plugin:1');
  });

  it('does nothing when deleting an empty key list', async () => {
    await provider.delMany([]);

    expect(client.unlink).not.toHaveBeenCalled();
    expect(client.del).not.toHaveBeenCalled();
  });

  it('deletes many keys with unlink when available', async () => {
    await provider.delMany(['plugin:1', 'plugin:2']);

    expect(client.unlink).toHaveBeenCalledWith(
      'cache:plugin:1',
      'cache:plugin:2',
    );
    expect(client.del).not.toHaveBeenCalled();
  });

  it('falls back to del when unlink is unavailable', async () => {
    delete client.unlink;

    await provider.delMany(['plugin:1', 'plugin:2']);

    expect(client.del).toHaveBeenCalledWith(
      'cache:plugin:1',
      'cache:plugin:2',
    );
  });
});

function createRedisClientMock(): jest.Mocked<RedisCacheClient> {
  return {
    get: jest.fn(),
    set: jest.fn(),
    setEx: jest.fn(),
    del: jest.fn(),
    unlink: jest.fn(),
  };
}
