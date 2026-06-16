import type { PermissionDto } from '@saas-forge/contracts/access/permission';

type Translate = (
  key: string,
  values?: Record<string, unknown>,
  fallback?: string,
) => string;

export function getPermissionName(t: Translate, permission: PermissionDto) {
  return t(
    getPermissionI18nKey(permission.code, 'name'),
    {},
    formatCodeLabel(permission.code),
  );
}

export function getPermissionDescription(
  t: Translate,
  permission: PermissionDto,
) {
  return t(getPermissionI18nKey(permission.code, 'description'), {}, '');
}

export function getPermissionCategoryName(t: Translate, category: string) {
  return t(
    `permission.categories.${normalizePermissionCode(category)}`,
    {},
    formatCodeLabel(category),
  );
}

export function getPermissionI18nKey(
  code: string,
  field: 'name' | 'description',
) {
  return `permission.codes.${normalizePermissionCode(code)}.${field}`;
}

export function formatCodeLabel(code: string) {
  return code
    .split(/[_:.-]+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizePermissionCode(code: string) {
  return code.replace(/[^a-zA-Z0-9]+/g, '_');
}
