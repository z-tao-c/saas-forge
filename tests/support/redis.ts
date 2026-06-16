import { GenericContainer, type StartedTestContainer } from 'testcontainers';
import Redis from 'ioredis';

export type StartedTestRedis = {
  container: StartedTestContainer;
  redisUrl: string;
  flush: () => Promise<void>;
  stop: () => Promise<void>;
};

export async function startTestRedis(): Promise<StartedTestRedis> {
  const container = await new GenericContainer('redis:7-alpine')
    .withExposedPorts(6379)
    .start();
  const redisUrl = `redis://${container.getHost()}:${container.getMappedPort(
    6379,
  )}/0`;

  return {
    container,
    redisUrl,
    flush: () => flushRedis(redisUrl),
    async stop() {
      await container.stop();
    },
  };
}

export async function flushRedis(redisUrl: string) {
  const client = new Redis(redisUrl);
  try {
    await client.flushdb();
  } finally {
    client.disconnect();
  }
}
