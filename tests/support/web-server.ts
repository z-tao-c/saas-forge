import type { ChildProcess } from 'node:child_process';
import { loadWebTestEnv } from './env';
import {
  startWorkspaceCommand,
  stopProcessTree,
  waitForHttpReady,
} from './process';

export type StartedWebServer = {
  origin: string;
  process: ChildProcess;
  stop: () => Promise<void>;
};

export async function startWebServer(params: {
  apiOrigin: string;
  port?: number;
}): Promise<StartedWebServer> {
  loadWebTestEnv();

  const port = params.port ?? 3000;
  const origin = `http://127.0.0.1:${port}`;
  const env = {
    ...process.env,
    NEXT_PUBLIC_AUTH_URL: params.apiOrigin,
    NEXT_PUBLIC_BASE_URL: params.apiOrigin,
    NODE_ENV: 'test',
  };

  const webProcess = startWorkspaceCommand({
    command: 'pnpm',
    args: [
      '--filter',
      '@saas-forge/web',
      'exec',
      'next',
      'dev',
      '--port',
      String(port),
    ],
    env,
  });

  await waitForHttpReady({
    process: webProcess,
    url: `${origin}/login`,
    isReady: (response) => response.ok,
  });

  return {
    origin,
    process: webProcess,
    stop: () => stopProcessTree(webProcess),
  };
}
