const unitConfig = require('./unit.config.cjs');

/** @type {import('jest').Config} */
module.exports = {
  ...unitConfig,
  globalSetup: '<rootDir>/api/test/global-setup.ts',
  globalTeardown: '<rootDir>/api/test/global-teardown.ts',
  maxWorkers: 1,
  setupFiles: ['<rootDir>/api/test/setup-uuid.ts'],
  testMatch: ['<rootDir>/api/src/**/*.(int|integration).spec.ts'],
  testPathIgnorePatterns: ['/node_modules/'],
};
