const mockRedisInstances: MockRedisInstance[] = [];
const mockClusterInstances: MockRedisInstance[] = [];

const mockRedisConstructor = jest.fn((...args: unknown[]) =>
  createRedisClientMock(args, mockRedisInstances),
);
const mockClusterConstructor = jest.fn((...args: unknown[]) =>
  createRedisClientMock(args, mockClusterInstances),
);

jest.mock('ioredis', () => ({
  __esModule: true,
  default: mockRedisConstructor,
  Cluster: mockClusterConstructor,
}));

import {
  getCacheRuntimeConfig,
  resetCacheRuntimeConfig,
} from './cache.config';
import { MultiLevelCacheProvider } from './provider/multi-level-cache.provider';
import { LocalCacheProvider } from './provider/local-cache.provider';
import { RedisCacheProvider } from './provider/redis-cache.provider';

const originalEnv = process.env;

describe('Cache config', () => {
  beforeEach(() => {
    resetCacheRuntimeConfig();
    jest.clearAllMocks();
    mockRedisInstances.length = 0;
    mockClusterInstances.length = 0;
    process.env = { ...originalEnv };
    clearCacheEnv();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('creates a local cache runtime config by default', async () => {
    process.env.CACHE_TTL = '120';
    process.env.CACHE_NULL_TTL = '8';

    const config = getCacheRuntimeConfig();

    expect(config.provider).toBeInstanceOf(LocalCacheProvider);
    expect(config.cacheModuleOptions).toEqual({
      defaults: {
        ttl: 120,
        nullTtl: 8,
      },
      provider: config.provider,
    });
    await config.provider.set('key', 'value');
    await expect(config.provider.get('key')).resolves.toBe('value');
  });

  it('returns the same cached config instance during one module lifetime', async () => {
    expect(getCacheRuntimeConfig()).toBe(getCacheRuntimeConfig());
  });

  it('accepts "local" as an alias for the lru cache type', async () => {
    process.env.CACHE_TYPE = ' local ';

    expect(getCacheRuntimeConfig().provider).toBeInstanceOf(
      LocalCacheProvider,
    );
  });

  it('throws error when the cache type is illegal', async () => {
    process.env.CACHE_TYPE = 'memory';

    expect(() => getCacheRuntimeConfig()).toThrow(
      'Invalid CACHE_TYPE: "memory". Supported values are "lru", "redis", "multi-level".',
    );
  });

  it('creates a redis provider from standalone redis url env', async () => {
    process.env.CACHE_TYPE = 'redis';
    process.env.REDIS_URL = 'redis://localhost:6379/1';
    process.env.REDIS_KEY_PREFIX = 'cache:';

    const config = getCacheRuntimeConfig();
    const redisInstance = getRedisInstance();
    const delMany = config.provider.delMany;
    await config.provider.set('plugin:1', { enabled: true }, { ttl: 45 });
    expect(delMany).toBeDefined();
    await delMany?.call(config.provider, ['plugin:1', 'plugin:2']);

    expect(config.provider).toBeInstanceOf(RedisCacheProvider);
    expect(mockRedisConstructor).toHaveBeenCalledWith(
      'redis://localhost:6379/1',
    );
    expect(redisInstance.client.on).toHaveBeenCalledWith(
      'error',
      expect.any(Function),
    );
    expect(redisInstance.client.set).toHaveBeenCalledWith(
      'cache:plugin:1',
      JSON.stringify({ enabled: true }),
      'EX',
      45,
    );
    expect(redisInstance.client.unlink).toHaveBeenCalledWith(
      'cache:plugin:1',
      'cache:plugin:2',
    );
  });

  it('creates a redis provider from standalone host env', async () => {
    process.env.CACHE_TYPE = 'redis';
    process.env.REDIS_HOST = '127.0.0.1';
    process.env.REDIS_PORT = '6380';
    process.env.REDIS_DB = '2';
    process.env.REDIS_USERNAME = 'cache-user';
    process.env.REDIS_PASSWORD = 'secret';

    getCacheRuntimeConfig();

    expect(mockRedisConstructor).toHaveBeenCalledWith({
      host: '127.0.0.1',
      port: 6380,
      db: 2,
      username: 'cache-user',
      password: 'secret',
    });
  });

  it('throws when redis standalone host is missing', async () => {
    process.env.CACHE_TYPE = 'redis';

    expect(() => getCacheRuntimeConfig()).toThrow(
      'Missing required environment variable: REDIS_HOST',
    );
  });

  it('creates a multi-level cache provider with redis l2 storage', async () => {
    process.env.CACHE_TYPE = 'multi-level';
    process.env.REDIS_HOST = 'redis.local';
    process.env.CACHE_L1_MAX = '20';
    process.env.CACHE_L1_TTL = '15';
    process.env.CACHE_BACKFILL_TTL = '9';

    const config = getCacheRuntimeConfig();
    const redisInstance = getRedisInstance();
    redisInstance.client.get.mockResolvedValueOnce(JSON.stringify({
      from: 'redis',
    }));

    await expect(config.provider.get('misses-l1')).resolves.toEqual({
      from: 'redis',
    });
    await expect(config.provider.get('misses-l1')).resolves.toEqual({
      from: 'redis',
    });

    expect(config.provider).toBeInstanceOf(MultiLevelCacheProvider);
    expect(mockRedisConstructor).toHaveBeenCalledWith({
      host: 'redis.local',
      port: 6379,
      db: 0,
    });
    expect(redisInstance.client.get).toHaveBeenCalledTimes(1);
  });

  it('creates a redis cluster client from cluster node env', async () => {
    process.env.CACHE_TYPE = 'redis';
    process.env.REDIS_MODE = 'cluster';
    process.env.REDIS_CLUSTER_NODES = 'redis-1:6379, redis-2:6380';
    process.env.REDIS_USERNAME = 'cluster-user';
    process.env.REDIS_PASSWORD = 'cluster-secret';
    process.env.REDIS_TLS_ENABLED = 'true';

    getCacheRuntimeConfig();

    expect(mockClusterConstructor).toHaveBeenCalledWith(
      [
        { host: 'redis-1', port: 6379 },
        { host: 'redis-2', port: 6380 },
      ],
      {
        redisOptions: {
          username: 'cluster-user',
          password: 'cluster-secret',
          tls: {},
        },
      },
    );
  });

  it('creates a redis sentinel client from sentinel env', async () => {
    process.env.CACHE_TYPE = 'redis';
    process.env.REDIS_MODE = 'sentinel';
    process.env.REDIS_SENTINEL_MASTER_NAME = 'mymaster';
    process.env.REDIS_SENTINELS = 'sentinel-1:26379,sentinel-2:26380';
    process.env.REDIS_DB = '3';
    process.env.REDIS_SENTINEL_USERNAME = 'sentinel-user';
    process.env.REDIS_SENTINEL_PASSWORD = 'sentinel-secret';
    process.env.REDIS_SENTINEL_TLS_ENABLED = 'true';

    getCacheRuntimeConfig();

    expect(mockRedisConstructor).toHaveBeenCalledWith({
      name: 'mymaster',
      sentinels: [
        { host: 'sentinel-1', port: 26379 },
        { host: 'sentinel-2', port: 26380 },
      ],
      db: 3,
      sentinelUsername: 'sentinel-user',
      sentinelPassword: 'sentinel-secret',
      enableTLSForSentinelMode: true,
    });
  });

  it('throws on invalid redis mode and redis node values', async () => {
    process.env.CACHE_TYPE = 'redis';
    process.env.REDIS_MODE = 'replica';

    expect(() => getCacheRuntimeConfig()).toThrow(
      'Invalid REDIS_MODE: "replica". Supported values are "standalone", "cluster", "sentinel".',
    );

    resetCacheRuntimeConfig();
    process.env.REDIS_MODE = 'cluster';
    process.env.REDIS_CLUSTER_NODES = 'redis-1';

    expect(() => getCacheRuntimeConfig()).toThrow(
      'Invalid Redis node: "redis-1". Expected format "host:port".',
    );
  });

  it('throws on invalid numeric env values', async () => {
    process.env.CACHE_TTL = '0';

    expect(() => getCacheRuntimeConfig()).toThrow(
      'CACHE_TTL must be a positive integer. Received: 0',
    );

    resetCacheRuntimeConfig();
    process.env.CACHE_TTL = '300';
    process.env.CACHE_TYPE = 'redis';
    process.env.REDIS_HOST = 'localhost';
    process.env.REDIS_DB = '-1';

    expect(() => getCacheRuntimeConfig()).toThrow(
      'REDIS_DB must be a non-negative integer. Received: -1',
    );
  });
});

function createRedisClientMock(
  args: unknown[],
  target: MockRedisInstance[],
) {
  const client: MockRedisClient = {
    del: jest.fn<Promise<number>, string[]>(async () => 1),
    get: jest.fn<Promise<string | null>, [string]>(async () => null),
    on: jest.fn<unknown, [string, (...args: unknown[]) => void]>(),
    set: jest.fn<
      Promise<string>,
      [string, string] | [string, string, string, number]
    >(async () => 'OK'),
    unlink: jest.fn<Promise<number>, string[]>(async () => 1),
  };

  target.push({
    args,
    client,
  });

  return client;
}

function clearCacheEnv() {
  for (const key of [
    'AUTH_SECONDARY_STORAGE_PREFIX',
    'CACHE_BACKFILL_TTL',
    'CACHE_L1_MAX',
    'CACHE_L1_TTL',
    'CACHE_LRU_MAX',
    'CACHE_LRU_TTL',
    'CACHE_NULL_TTL',
    'CACHE_TTL',
    'CACHE_TYPE',
    'REDIS_CLUSTER_NODES',
    'REDIS_DB',
    'REDIS_HOST',
    'REDIS_KEY_PREFIX',
    'REDIS_MODE',
    'REDIS_NODE_PORT',
    'REDIS_PASSWORD',
    'REDIS_PORT',
    'REDIS_SENTINEL_MASTER_NAME',
    'REDIS_SENTINEL_PASSWORD',
    'REDIS_SENTINEL_TLS_ENABLED',
    'REDIS_SENTINEL_USERNAME',
    'REDIS_SENTINELS',
    'REDIS_TLS_ENABLED',
    'REDIS_URL',
    'REDIS_USERNAME',
  ]) {
    delete process.env[key];
  }
}

function getRedisInstance(index = 0) {
  const instance = mockRedisInstances[index];

  if (!instance) {
    throw new Error(`Expected redis instance at index ${index}`);
  }

  return instance;
}

type MockRedisClient = {
  del: jest.Mock<Promise<number>, string[]>;
  get: jest.Mock<Promise<string | null>, [string]>;
  on: jest.Mock<unknown, [string, (...args: unknown[]) => void]>;
  set: jest.Mock<
    Promise<string>,
    [string, string] | [string, string, string, number]
  >;
  unlink: jest.Mock<Promise<number>, string[]>;
};

type MockRedisInstance = {
  args: unknown[];
  client: MockRedisClient;
};
