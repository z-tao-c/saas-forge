import { useQueryClient } from '@tanstack/react-query';
import type { MenuItem } from '@saas-forge/contracts/menu';
import { useCallback } from 'react';

const MENU_TREE_KEY = ['access', 'menus', 'tree'] as const;

export function useMenuTreeCache() {
  const queryClient = useQueryClient();

  const set = useCallback(
    (data: MenuItem[]) => {
      queryClient.setQueryData(MENU_TREE_KEY, data);
    },
    [queryClient],
  );

  const get = useCallback(() => {
    return queryClient.getQueryData<MenuItem[]>(MENU_TREE_KEY);
  }, [queryClient]);

  return {
    setMenuTreeCache: set,
    getMenuTreeCache: get,
  };
}
