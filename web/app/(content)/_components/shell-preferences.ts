'use client';

import { useCallback, useEffect, useState } from 'react';

export type MenuMode = 'sidebar' | 'topbar';

const MENU_MODE_STORAGE_KEY = 'saas-forge-menu-mode';
const MENU_MODE_EVENT = 'saas-forge-menu-mode-change';

export function useMenuModePreference() {
  const [menuMode, setMenuModeState] = useState<MenuMode>('sidebar');

  useEffect(() => {
    setMenuModeState(readStoredMenuMode());

    const syncMenuMode = () => {
      setMenuModeState(readStoredMenuMode());
    };

    window.addEventListener('storage', syncMenuMode);
    window.addEventListener(MENU_MODE_EVENT, syncMenuMode);

    return () => {
      window.removeEventListener('storage', syncMenuMode);
      window.removeEventListener(MENU_MODE_EVENT, syncMenuMode);
    };
  }, []);

  const setMenuMode = useCallback((nextMode: MenuMode) => {
    window.localStorage.setItem(MENU_MODE_STORAGE_KEY, nextMode);
    setMenuModeState(nextMode);
    window.dispatchEvent(new Event(MENU_MODE_EVENT));
  }, []);

  return {
    menuMode,
    setMenuMode,
  };
}

function readStoredMenuMode(): MenuMode {
  if (typeof window === 'undefined') {
    return 'sidebar';
  }

  const storedValue = window.localStorage.getItem(MENU_MODE_STORAGE_KEY);
  return storedValue === 'topbar' ? 'topbar' : 'sidebar';
}
