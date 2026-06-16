import { readFileSync } from 'node:fs';
import path from 'node:path';

export type WebE2eRuntime = {
  apiOrigin: string;
  databaseUrl: string;
  redisUrl: string;
  webOrigin: string;
};

export function readWebE2eRuntime(): WebE2eRuntime {
  const runtimePath = path.join(__dirname, '.runtime.json');
  return JSON.parse(readFileSync(runtimePath, 'utf8')) as WebE2eRuntime;
}
