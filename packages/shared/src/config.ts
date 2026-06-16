import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import path from 'node:path';

export interface AppEnv {
  NODE_ENV: string;
}

let loaded = false;

export function loadEnv(): AppEnv {
  const NODE_ENV = process.env.NODE_ENV ?? 'development';
  process.env.NODE_ENV = NODE_ENV;

  if (!loaded) {
    const workspaceRoot = findWorkspaceRoot(process.cwd());

    const envFiles = [
      `.env.${NODE_ENV}.local`,
      `.env.${NODE_ENV}`,
      `.env.local`,
      `.env`,
    ];

    for (const file of envFiles) {
      const fullPath = path.join(workspaceRoot, file);
      if (existsSync(fullPath)) {
        dotenv.config({ path: fullPath });
      }
    }
    loaded = true;
  }

  return {
    NODE_ENV,
  };
}

function findWorkspaceRoot(startDir: string): string {
  let currentDir = path.resolve(startDir);

  while (true) {
    if (existsSync(path.join(currentDir, 'pnpm-workspace.yaml'))) {
      return currentDir;
    }

    const parentDir = path.dirname(currentDir);

    if (parentDir === currentDir) {
      throw new Error(`Unable to find workspace root from ${startDir}`);
    }

    currentDir = parentDir;
  }
}
