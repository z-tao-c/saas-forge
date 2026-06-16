const USER_ACCESS_SNAPSHOT_CACHE_PREFIX = 'user-access-snapshot';
const MENU_TREE_CACHE_KEY = 'menu:tree:all';

export function buildCacheKey(
  namespace: string,
  ...parts: Array<string | number>
) {
  return [namespace, ...parts].join(':');
}

export function getUserAccessSnapshotCacheKey(userId: string): string {
  return buildCacheKey(USER_ACCESS_SNAPSHOT_CACHE_PREFIX, userId);
}

export function getUserAccessSnapshotCacheKeys(userIds: string[]): string[] {
  return [...new Set(userIds)].map(getUserAccessSnapshotCacheKey);
}

export function getMenuTreeCacheKey(): string {
  return MENU_TREE_CACHE_KEY;
}
