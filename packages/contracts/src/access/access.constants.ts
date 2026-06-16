export const PERMISSION_CATEGORY = {
  SYSTEM: 'system',
  USER: 'user',
  ROLE: 'role',
  PERMISSION: 'permission',
  MENU: 'menu',
} as const;

export const SYSTEM_ROLE_IDS = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MEMBER: 'member',
} as const;

export const ACCESS_CONSTANTS = {
  PERMISSION_CATEGORY,
  SYSTEM_ROLE_IDS,
} as const;
