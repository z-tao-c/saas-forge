/** @type {import('jest').Config} */
module.exports = {
  clearMocks: true,
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/main.ts',
    '!src/**/*.d.ts',
    '!src/**/*.spec.ts',
    '!src/**/*.int.spec.ts',
    '!src/**/*.integration.spec.ts',
    '!test/**/*.ts',
  ],
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/test/',
    '\\.spec\\.ts$',
    '\\.int\\.spec\\.ts$',
    '\\.integration\\.spec\\.ts$',
  ],
  moduleFileExtensions: ['js', 'json', 'ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  rootDir: '.',
  testEnvironment: 'node',
  testRegex: '^(?!.*\\.(int|integration)\\.spec\\.ts$).*\\.spec\\.ts$',
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
      },
    ],
  },
};
