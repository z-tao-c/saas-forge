'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type ResolvedTheme = 'dark-pro' | 'light-pro';
export type ThemePreference = 'dark-pro' | 'light-pro' | 'system';

type ThemeContextValue = {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
};

const STORAGE_KEY = 'saas-forge-theme';
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>('system');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('dark-pro');

  useEffect(() => {
    const storedTheme = readStoredTheme();
    const nextTheme = storedTheme ?? 'system';

    setThemeState(nextTheme);
    applyTheme(nextTheme, setResolvedTheme);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const currentTheme = readStoredTheme() ?? nextTheme;
      if (currentTheme === 'system') {
        applyTheme('system', setResolvedTheme);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  function setTheme(nextTheme: ThemePreference) {
    setThemeState(nextTheme);
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
    applyTheme(nextTheme, setResolvedTheme);
  }

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
    }),
    [resolvedTheme, theme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider.');
  }

  return context;
}

function readStoredTheme(): ThemePreference | null {
  const storedValue = window.localStorage.getItem(STORAGE_KEY);
  if (
    storedValue === 'dark-pro' ||
    storedValue === 'light-pro' ||
    storedValue === 'system'
  ) {
    return storedValue as ThemePreference;
  }

  return null;
}

function applyTheme(
  theme: ThemePreference,
  setResolvedTheme: (theme: ResolvedTheme) => void,
) {
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark-pro'
    : 'light-pro';
  const nextResolvedTheme = theme === 'system' ? systemTheme : theme;

  root.dataset.theme = nextResolvedTheme;
  root.dataset.themeMode = theme;
  setResolvedTheme(nextResolvedTheme);
}
