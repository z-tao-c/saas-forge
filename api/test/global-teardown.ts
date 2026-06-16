import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const TEST_CONTAINER_INFO_FILE = path.resolve(__dirname, '..', '.testcontainer.json');
const execFileAsync = promisify(execFile);

export default async function globalTeardown() {
  let file: string;
  try {
    file = await fs.readFile(TEST_CONTAINER_INFO_FILE, 'utf-8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return;
    }
    throw error;
  }

  const info = JSON.parse(file);

  await execFileAsync('docker', ['stop', info.containerId]);
  await fs.unlink(TEST_CONTAINER_INFO_FILE);
}
