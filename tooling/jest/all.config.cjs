/** @type {import('jest').Config} */
module.exports = {
  rootDir: '../..',
  projects: [
    '<rootDir>/tooling/jest/unit.config.cjs',
    '<rootDir>/tooling/jest/integration.config.cjs',
  ],
  maxWorkers: 1,
};
