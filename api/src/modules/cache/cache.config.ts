import type { CacheProvider } from './provider/cache-provider.interface';
import Redis, { Cluster } from 'ioredis';
import { LocalCacheProvider } from './provider/local-cache.provider';
import { MultiLevelCacheProvider } from './provider/multi-level-cache.provider';
import {
  RedisCacheProvider,
  type RedisCacheClient,
} from './provider/redis-cache.provider';
import type { CacheModuleOptions } from './service/cache.types';

type CacheType = 'lru' | 'redis' | 'multi-level';
type RedisMode = 'standalone' | 'cluster' | 'sentinel';

interface CacheRuntimeConfig {
  cacheModuleOptions: CacheModuleOptions;
  provider: CacheProvider;
}

type IoredisClientLike = {
  del(...keys: string[]): Promise<number>;
  get(key: string): Promise<string | null>;
  on(event: string, listener: (...args: unknown[]) => void): unknown;
  unlink?(...keys: string[]): Promise<number>;
};

let cachedConfig: CacheRuntimeConfig | null = null;

export function getCacheRuntimeConfig(): CacheRuntimeConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const cacheType = normalizeCacheType(process.env.CACHE_TYPE);
  const defaults = {
    ttl: readPositiveInt('CACHE_TTL', 300),
    nullTtl: readPositiveInt('CACHE_NULL_TTL', 30),
  };
  if (cacheType === 'redis') {
    const provider = createRedisProviderFromEnv();

    cachedConfig = {
      cacheModuleOptions: {
        defaults,
        provider,
      },
      provider,
    };

    return cachedConfig;
  }

  if (cacheType === 'multi-level') {
    const backfillTtl = readOptionalPositiveInt('CACHE_BACKFILL_TTL');
    const provider = new MultiLevelCacheProvider({
      l1: new LocalCacheProvider({
        max: readPositiveInt('CACHE_L1_MAX', 1000),
        ttl: readPositiveInt('CACHE_L1_TTL', 60),
      }),
      l2: createRedisProviderFromEnv(),
      ...(backfillTtl
        ? {
            backfillTtl,
          }
        : {}),
    });

    cachedConfig = {
      cacheModuleOptions: {
        defaults,
        provider,
      },
      provider,
    };

    return cachedConfig;
  }

  const lruTtl = readOptionalPositiveInt('CACHE_LRU_TTL');
  const provider = new LocalCacheProvider({
    max: readPositiveInt('CACHE_LRU_MAX', 1000),
    ...(lruTtl
      ? {
          ttl: lruTtl,
        }
      : {}),
  });

  cachedConfig = {
    cacheModuleOptions: {
      defaults,
      provider,
    },
    provider,
  };

  return cachedConfig;
}

export function resetCacheRuntimeConfig(): void {
  cachedConfig = null;
}

function normalizeCacheType(value: string | undefined): CacheType {
  const normalized = value?.trim().toLowerCase();

  if (!normalized || normalized === 'lru' || normalized === 'local') {
    return 'lru';
  }

  if (normalized === 'redis') {
    return 'redis';
  }

  if (
    normalized === 'multi' ||
    normalized === 'multi-level' ||
    normalized === 'multilevel'
  ) {
    return 'multi-level';
  }

  throw new Error(
    `Invalid CACHE_TYPE: "${value}". Supported values are "lru", "redis", "multi-level".`,
  );
}

function createRedisProviderFromEnv() {
  const redisKeyPrefix = process.env.REDIS_KEY_PREFIX ?? '';
  const client = createIoredisCacheClientFromEnv();

  return new RedisCacheProvider({
    client,
    keyPrefix: redisKeyPrefix,
  });
}

function createIoredisCacheClientFromEnv(): RedisCacheClient {
  const redisMode = normalizeRedisMode(process.env.REDIS_MODE);
  const client = createIoredisClient(redisMode);
  const commandClient = client as IoredisClientLike & {
    set(
      key: string,
      value: string,
      mode?: string,
      duration?: number,
    ): Promise<unknown>;
  };

  client.on('error', (error) => {
    console.error('[cache] redis client error', error);
  });

  return {
    async get(key: string) {
      return client.get(key);
    },
    async set(key: string, value: string) {
      await commandClient.set(key, value);
    },
    async setEx(key: string, seconds: number, value: string) {
      await commandClient.set(key, value, 'EX', seconds);
    },
    async del(...keys: string[]) {
      return client.del(...keys);
    },
    async unlink(...keys: string[]) {
      if (client.unlink) {
        return client.unlink(...keys);
      }

      return client.del(...keys);
    },
  };
}

function createIoredisClient(mode: RedisMode): IoredisClientLike {
  if (mode === 'cluster') {
    return createIoredisClusterClient();
  }

  if (mode === 'sentinel') {
    return createIoredisSentinelClient();
  }

  return createIoredisStandaloneClient();
}

function createIoredisStandaloneClient(): IoredisClientLike {
  const redisUrl = process.env.REDIS_URL?.trim();

  if (redisUrl) {
    return new Redis(redisUrl);
  }

  const host = requireEnv('REDIS_HOST');

  return new Redis({
    host,
    port: readPositiveInt('REDIS_PORT', 6379),
    db: readNonNegativeInt('REDIS_DB', 0),
    ...(process.env.REDIS_USERNAME?.trim()
      ? {
          username: process.env.REDIS_USERNAME.trim(),
        }
      : {}),
    ...(process.env.REDIS_PASSWORD?.trim()
      ? {
          password: process.env.REDIS_PASSWORD.trim(),
        }
      : {}),
  });
}

function createIoredisClusterClient(): IoredisClientLike {
  const nodesValue = requireEnv('REDIS_CLUSTER_NODES');
  const nodes = nodesValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map(parseRedisNode);

  if (nodes.length === 0) {
    throw new Error(
      'REDIS_CLUSTER_NODES must contain at least one host:port entry.',
    );
  }

  return new Cluster(nodes, {
    redisOptions: {
      ...(process.env.REDIS_USERNAME?.trim()
        ? {
            username: process.env.REDIS_USERNAME.trim(),
          }
        : {}),
      ...(process.env.REDIS_PASSWORD?.trim()
        ? {
            password: process.env.REDIS_PASSWORD.trim(),
          }
        : {}),
      ...(process.env.REDIS_TLS_ENABLED?.trim() === 'true'
        ? {
            tls: {},
          }
        : {}),
    },
  });
}

function createIoredisSentinelClient(): IoredisClientLike {
  const masterName = requireEnv('REDIS_SENTINEL_MASTER_NAME');
  const sentinelsValue = requireEnv('REDIS_SENTINELS');
  const sentinels = sentinelsValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map(parseRedisNode);

  if (sentinels.length === 0) {
    throw new Error(
      'REDIS_SENTINELS must contain at least one host:port entry.',
    );
  }

  return new Redis({
    name: masterName,
    sentinels,
    db: readNonNegativeInt('REDIS_DB', 0),
    ...(process.env.REDIS_USERNAME?.trim()
      ? {
          username: process.env.REDIS_USERNAME.trim(),
        }
      : {}),
    ...(process.env.REDIS_PASSWORD?.trim()
      ? {
          password: process.env.REDIS_PASSWORD.trim(),
        }
      : {}),
    ...(process.env.REDIS_SENTINEL_USERNAME?.trim()
      ? {
          sentinelUsername: process.env.REDIS_SENTINEL_USERNAME.trim(),
        }
      : {}),
    ...(process.env.REDIS_SENTINEL_PASSWORD?.trim()
      ? {
          sentinelPassword: process.env.REDIS_SENTINEL_PASSWORD.trim(),
        }
      : {}),
    ...(process.env.REDIS_TLS_ENABLED?.trim() === 'true'
      ? {
          tls: {},
        }
      : {}),
    ...(process.env.REDIS_SENTINEL_TLS_ENABLED?.trim() === 'true'
      ? {
          enableTLSForSentinelMode: true,
        }
      : {}),
  });
}

function normalizeRedisMode(value: string | undefined): RedisMode {
  const normalized = value?.trim().toLowerCase();

  if (!normalized || normalized === 'standalone' || normalized === 'single') {
    return 'standalone';
  }

  if (normalized === 'cluster') {
    return 'cluster';
  }

  if (normalized === 'sentinel') {
    return 'sentinel';
  }

  throw new Error(
    `Invalid REDIS_MODE: "${value}". Supported values are "standalone", "cluster", "sentinel".`,
  );
}

function parseRedisNode(value: string) {
  const [host, portValue] = value.split(':');

  if (!host?.trim() || !portValue?.trim()) {
    throw new Error(
      `Invalid Redis node: "${value}". Expected format "host:port".`,
    );
  }

  return {
    host: host.trim(),
    port: parsePositiveInt('REDIS_NODE_PORT', portValue.trim()),
  };
}

function requireEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function readPositiveInt(name: string, fallback: number) {
  const value = process.env[name];

  if (!value?.trim()) {
    return fallback;
  }

  return parsePositiveInt(name, value);
}

function readOptionalPositiveInt(name: string) {
  const value = process.env[name];

  if (!value?.trim()) {
    return undefined;
  }

  return parsePositiveInt(name, value);
}

function readNonNegativeInt(name: string, fallback: number) {
  const value = process.env[name];

  if (!value?.trim()) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(
      `${name} must be a non-negative integer. Received: ${value}`,
    );
  }

  return parsed;
}

function parsePositiveInt(name: string, value: string) {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer. Received: ${value}`);
  }

  return parsed;
}
