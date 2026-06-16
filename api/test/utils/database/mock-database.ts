import { jest } from '@jest/globals';
import { createTableMock } from './table';

jest.mock('@saas-forge/database', () => ({
  getDatabase: jest.fn(),
  menu: createTableMock('menu'),
  permission: createTableMock('permission'),
  role: createTableMock('role'),
  rolePermission: createTableMock('rolePermission'),
  user: createTableMock('user'),
  userRole: createTableMock('userRole'),
  userStatusLog: createTableMock('userStatusLog'),
}));
