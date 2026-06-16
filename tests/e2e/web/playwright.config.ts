import { defineConfig, type PlaywrightTestConfig } from '@playwright/test';

const webBaseURL = process.env.E2E_WEB_BASE_URL ?? 'http://127.0.0.1:3000';

const config: PlaywrightTestConfig = {
  testDir: './specs',
  testMatch: '**/*.e2e.ts',
  outputDir: './test-results',
  globalSetup: './global-setup',
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: webBaseURL,
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
};

export default defineConfig(config);
