import {
  execFile,
  spawn,
  type ChildProcess,
  type StdioOptions,
} from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { workspaceRoot } from './env';

const execFileAsync = promisify(execFile);

type StartWorkspaceCommandOptions = {
  command: string;
  args: string[];
  env: NodeJS.ProcessEnv;
  pipeOutput?: boolean;
};

export function startWorkspaceCommand({
  command,
  args,
  env,
  pipeOutput = true,
}: StartWorkspaceCommandOptions): ChildProcess {
  const stdio: StdioOptions = pipeOutput
    ? ['ignore', 'pipe', 'pipe']
    : 'inherit';

  if (process.platform === 'win32') {
    return spawn([command, ...args].join(' '), [], {
      cwd: workspaceRoot,
      env,
      shell: true,
      stdio,
    });
  }

  return spawn(command, args, {
    cwd: workspaceRoot,
    env,
    stdio,
  });
}

export async function stopProcessTree(childProcess: ChildProcess) {
  if (childProcess.exitCode !== null || childProcess.killed) {
    return;
  }

  if (process.platform === 'win32') {
    if (!childProcess.pid) {
      return;
    }

    await execFileAsync('taskkill', [
      '/pid',
      String(childProcess.pid),
      '/t',
      '/f',
    ]);
    return;
  }

  childProcess.kill('SIGTERM');
}

export async function waitForHttpReady(params: {
  process: ChildProcess;
  url: string;
  isReady?: (response: Response) => boolean;
  timeoutMs?: number;
}) {
  const logs: string[] = [];
  const collectLog = (chunk: Buffer) => {
    logs.push(chunk.toString());
    if (logs.length > 40) {
      logs.shift();
    }
  };

  params.process.stdout?.on('data', collectLog);
  params.process.stderr?.on('data', collectLog);

  let exited = false;
  params.process.once('exit', () => {
    exited = true;
  });

  const isReady = params.isReady ?? ((response: Response) => response.ok);
  const deadline = Date.now() + (params.timeoutMs ?? 60_000);

  while (Date.now() < deadline) {
    if (exited) {
      throw new Error(
        `Process exited before ${params.url} was ready.\n${logs.join('')}`,
      );
    }

    try {
      const response = await fetch(params.url, {
        headers: { accept: 'application/json' },
      });
      if (isReady(response)) {
        return;
      }
    } catch {
      // Keep polling until the server finishes booting.
    }

    await delay(500);
  }

  throw new Error(`Timed out waiting for ${params.url}.\n${logs.join('')}`);
}
