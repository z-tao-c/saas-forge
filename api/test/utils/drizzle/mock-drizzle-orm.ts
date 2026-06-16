import { jest } from '@jest/globals';

jest.mock('drizzle-orm', () => ({
  and: jest.fn((...args: unknown[]) => ({ op: 'and', args })),
  asc: jest.fn((column: unknown) => ({ op: 'asc', column })),
  count: jest.fn(() => ({ op: 'count' })),
  eq: jest.fn((left: unknown, right: unknown) => ({ op: 'eq', left, right })),
  ilike: jest.fn((left: unknown, right: unknown) => ({
    op: 'ilike',
    left,
    right,
  })),
  inArray: jest.fn((left: unknown, right: unknown) => ({
    op: 'inArray',
    left,
    right,
  })),
  isNull: jest.fn((value: unknown) => ({ op: 'isNull', value })),
  notInArray: jest.fn((left: unknown, right: unknown) => ({
    op: 'notInArray',
    left,
    right,
  })),
  or: jest.fn((...args: unknown[]) => ({ op: 'or', args })),
  sql: jest.fn((strings: TemplateStringsArray, ...values: unknown[]) => ({
    op: 'sql',
    strings,
    values,
  })),
}));
