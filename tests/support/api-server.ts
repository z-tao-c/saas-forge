import type { ChildProcess } from 'node:child_process';
import {
  startWorkspaceCommand,
  stopProcessTree,
  waitForHttpReady,
} from './process';

export type StartedApiServer = {
  origin: string;
  baseURL: string;
  process: ChildProcess;
  stop: () => Promise<void>;
};

export async function startApiServer(params: {
  databaseUrl: string;
  port?: number;
  redisUrl?: string | undefined;
  trustedOrigins?: string[];
}): Promise<StartedApiServer> {
  const port = params.port ?? 4000;
  const origin = `http://127.0.0.1:${port}`;
  const env = {
    ...process.env,
    BETTER_AUTH_URL: origin,
    BETTER_AUTH_USE_SECONDARY_STORAGE: 'false',
    CACHE_TYPE: params.redisUrl ? 'redis' : 'lru',
    DATABASE_URL: params.databaseUrl,
    NODE_ENV: 'test',
    PORT: String(port),
    ...(params.redisUrl ? { REDIS_URL: params.redisUrl } : {}),
    TEST_DATABASE_URL: params.databaseUrl,
    TRUSTED_ORIGINS: params.trustedOrigins?.join(',') ?? '',
  };

  const apiProcess = startWorkspaceCommand({
    command: 'pnpm',
    args: ['--filter', '@saas-forge/api', 'exec', 'nest', 'start'],
    env,
  });

  await waitForHttpReady({
    process: apiProcess,
    url: `${origin}/api/access/role-tree`,
    isReady: (response) => response.status === 403 || response.ok,
  });

  return {
    origin,
    baseURL: `${origin}/api/`,
    process: apiProcess,
    stop: () => stopProcessTree(apiProcess),
  };
}
