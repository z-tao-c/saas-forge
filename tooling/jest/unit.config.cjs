/** @type {import('jest').Config} */
module.exports = {
  clearMocks: true,
  collectCoverageFrom: [
    'api/src/**/*.ts',
    'packages/*/src/**/*.ts',
    '!**/*.d.ts',
    '!**/*.spec.ts',
    '!**/*.int.spec.ts',
    '!**/*.integration.spec.ts',
    '!api/src/main.ts',
  ],
  coverageDirectory: '<rootDir>/coverage/unit',
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/api/test/',
    '\\.spec\\.ts$',
    '\\.int\\.spec\\.ts$',
    '\\.integration\\.spec\\.ts$',
  ],
  moduleFileExtensions: ['js', 'json', 'ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/api/$1',
    '^@saas-forge/contracts$': '<rootDir>/packages/contracts/src/index.ts',
    '^@saas-forge/contracts/(.*)$': '<rootDir>/packages/contracts/src/$1',
    '^@saas-forge/database$': '<rootDir>/packages/database/src/index.ts',
    '^@saas-forge/database/(.*)$': '<rootDir>/packages/database/src/$1',
    '^@saas-forge/shared$': '<rootDir>/packages/shared/src/index.ts',
    '^@saas-forge/shared/(.*)$': '<rootDir>/packages/shared/src/$1',
  },
  rootDir: '../..',
  testEnvironment: 'node',
  testMatch: ['<rootDir>/api/src/**/*.spec.ts'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '\\.(int|integration)\\.spec\\.ts$',
  ],
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tooling/tsconfig/jest.json',
      },
    ],
  },
};
