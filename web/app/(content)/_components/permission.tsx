import React, { createContext, useContext } from 'react';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import { PermissionCode } from '@saas-forge/contracts/authz';

const AccessSnapshotContext = createContext<
  UserAccessSnapshotResponseDto | undefined
>(undefined);

export function AccessSnapshotProvider({
  snapshot,
  children,
}: {
  snapshot: UserAccessSnapshotResponseDto;
  children: React.ReactNode;
}) {
  return (
    <AccessSnapshotContext.Provider value={snapshot}>
      {children}
    </AccessSnapshotContext.Provider>
  );
}

export function useAccessSnapshot() {
  return useContext(AccessSnapshotContext);
}

type PermissionMode = 'any' | 'all';

type PermissionProps = {
  permissions?: PermissionCode[];
  mode?: PermissionMode;
  fallback?: React.ReactNode;
  children: React.ReactNode;
};

export function Permission({
  permissions,
  mode = 'any',
  fallback = null,
  children,
}: PermissionProps) {
  const snapshot = useAccessSnapshot();
  if (!snapshot) {
    return fallback;
  }
  if (!permissions || permissions.length === 0) {
    return children;
  }
  const allowed =
    mode === 'all'
      ? hasAllPermission(snapshot, permissions)
      : hasAnyPermission(snapshot, permissions);
  return allowed ? children : fallback;
}

function hasAnyPermission(
  snapshot: UserAccessSnapshotResponseDto,
  permissions: string[],
): boolean {
  if (snapshot.isSuperAdmin) {
    return true;
  }

  return permissions.some((permission) => hasPermission(snapshot, permission));
}

function hasAllPermission(
  snapshot: UserAccessSnapshotResponseDto,
  permissions: string[],
): boolean {
  if (snapshot.isSuperAdmin) {
    return true;
  }

  return permissions.every((permission) => hasPermission(snapshot, permission));
}

function hasPermission(
  snapshot: UserAccessSnapshotResponseDto,
  permission: string,
): boolean {
  const permissions: unknown = snapshot.permissions;

  if (permissions instanceof Set) {
    return permissions.has(permission);
  }

  return Array.isArray(permissions) && permissions.includes(permission);
}
