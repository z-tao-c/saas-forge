import { v7 as uuidv7 } from 'uuid';
import { SYSTEM_ROLE_IDS } from '@saas-forge/contracts/access';
import { PermissionCodes } from '@saas-forge/contracts/authz';

type User = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
};
export const users: User[] = [
  {
    id: uuidv7(),
    name: 'Admin',
    email: 'admin@admin.com',
    emailVerified: true,
  },
];

type Account = {
  id: string;
  accountId: string;
  providerId: string;
  userId: string;
  password: string;
};

export const accounts: Account[] = [
  {
    id: uuidv7(),
    accountId: users[0]!.id,
    providerId: 'credential',
    userId: users[0]!.id,
    password:
      '6a1b4af87443596ed2baaa05892c0d40:97af7002e2be8a9ea1258b707dc9a7058b55fa0440b3e6c25e6f41b7b56b8eb59f41b24ccfda396c92853655bb7c66a83eafe6c84770cb2f0696f81c41276d45',
  },
];

type Role = {
  id: string;
  name: string;
  code: string;
  rank: number;
  sortOrder: number;
  isSystem: boolean;
};

export const roles: Role[] = [
  {
    id: SYSTEM_ROLE_IDS.SUPER_ADMIN,
    name: 'Super Administrator',
    code: 'super_administrator',
    rank: 100,
    sortOrder: 10,
    isSystem: true,
  },
  {
    id: SYSTEM_ROLE_IDS.ADMIN,
    name: 'Administrator',
    code: 'administrator',
    rank: 80,
    sortOrder: 20,
    isSystem: true,
  },
  {
    id: SYSTEM_ROLE_IDS.MEMBER,
    name: 'User',
    code: 'user',
    rank: 10,
    sortOrder: 30,
    isSystem: true,
  },
];

type UserRole = {
  id: string;
  userId: string;
  roleId: string;
};

export const userRoles: UserRole[] = [
  {
    id: uuidv7(),
    userId: users[0]!.id,
    roleId: roles[0]!.id,
  },
];

type MenuItem = {
  code: string;
  name: string;
  description?: string;
  icon: string;
  path?: string;
  permissionCode?: string;
  children?: MenuItem[];
};

export const menus: MenuItem[] = [
  {
    code: 'dashboard',
    name: 'Dashboard',
    icon: 'LayoutDashboard',
    path: '/dashboard',
  },

  {
    code: 'access',
    name: 'Access Control',
    icon: 'Shield',
    children: [
      {
        code: 'access.userManagement',
        name: 'User Management',
        icon: 'UsersRound',
        path: '/access/user-management',
        permissionCode: PermissionCodes.USER_READ,
      },
      {
        code: 'access.roleManagement',
        name: 'Role Management',
        icon: 'ShieldCheck',
        path: '/access/role-management',
        permissionCode: PermissionCodes.ROLE_READ,
      },
      {
        code: 'access.permissionManagement',
        name: 'Permission Management',
        icon: 'KeyRound',
        path: '/access/permission-management',
        permissionCode: PermissionCodes.PERMISSION_READ,
      },
    ],
  },

  {
    code: 'system',
    name: 'System',
    icon: 'Settings',
    children: [
      {
        code: 'system.auditLogs',
        name: 'Audit Logs',
        icon: 'FileClock',
        path: '/system/audit-logs',
        permissionCode: PermissionCodes.AUDIT_LOG_READ,
      },
    ],
  },
];
