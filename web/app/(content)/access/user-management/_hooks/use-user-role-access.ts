'use client';

import type { UserRoleAccessDto } from '@saas-forge/contracts/access/user';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getUserRoleAccess } from '../../../../../services/access/api';
import { groupPermissionsByCategory } from '../_utils/user-role';

export function useUserRoleAccess(selectedUserId?: string | undefined) {
  const [access, setAccess] = useState<UserRoleAccessDto>();
  const [accessLoading, setAccessLoading] = useState(false);

  const groupedPermissions = useMemo(
    () => groupPermissionsByCategory(access?.permissions ?? []),
    [access?.permissions],
  );

  const loadUserAccess = useCallback(async (userId: string) => {
    setAccessLoading(true);

    try {
      setAccess(await getUserRoleAccess(userId));
    } catch {
      setAccess(undefined);
    } finally {
      setAccessLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedUserId) {
      setAccess(undefined);
      return;
    }
    void loadUserAccess(selectedUserId);
  }, [loadUserAccess, selectedUserId]);

  return {
    access,
    accessLoading,
    groupedPermissions,
    setAccess,
    loadUserAccess,
  };
}
