import { defineConfig, type PlaywrightTestConfig } from '@playwright/test';

const apiBaseURL = 'http://127.0.0.1:4000/api/';

const config: PlaywrightTestConfig = {
  testDir: '.',
  outputDir: './test-results',
  globalSetup: './global-setup',
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: apiBaseURL,
    extraHTTPHeaders: {
      accept: 'application/json',
    },
  },
};

export default defineConfig(config);
