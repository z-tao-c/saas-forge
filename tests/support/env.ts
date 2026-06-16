import dotenv from 'dotenv';
import path from 'node:path';

export const workspaceRoot = path.resolve(__dirname, '..', '..');

export function loadWebTestEnv() {
  dotenv.config({
    path: path.join(workspaceRoot, 'web', '.env.test'),
    override: true,
  });
}
