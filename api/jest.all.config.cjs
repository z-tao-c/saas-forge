/** @type {import('jest').Config} */
module.exports = {
  projects: [
    '<rootDir>/jest.config.cjs',
    '<rootDir>/jest.integration.config.cjs',
  ],
  maxWorkers: 1,
};
