'use client';

import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import clsx from 'clsx';
import { redirect, usePathname, useRouter } from 'next/navigation';
import type { MouseEvent, ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { getMenus, getUserAccessSnapshot } from '../../../services/access/api';
import { useMenuTreeCache } from '../../../services/access/query';
import { AboutDialog } from './about-dialog';
import type { ShellMenuItem } from './menu-types';
import { AccessSnapshotProvider } from './permission';
import { ShellHeader } from './shell-header';
import { useMenuModePreference } from './shell-preferences';
import { Sidebar } from './sidebar';
import { authClient } from '../../../lib/auth/auth-client';
import { Spin } from '@/components/ui';
import { useI18n } from '@/i18n';
import { PROFILE_SNAPSHOT_UPDATED_EVENT } from '../profile/_events';

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<UserAccessSnapshotResponseDto>();
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [allMenus, setAllMenus] = useState<ShellMenuItem[]>([]);
  const { menuMode } = useMenuModePreference();
  const { getMenuTreeCache, setMenuTreeCache } = useMenuTreeCache();

  useEffect(() => {
    let mounted = true;
    const cachedMenus = getMenuTreeCache();

    if (cachedMenus) {
      setAllMenus(cachedMenus);
    }

    Promise.all([getUserAccessSnapshot(), getMenus()])
      .then(([result, menus]) => {
        if (!mounted) {
          return;
        }
        setMenuTreeCache(menus);
        setSnapshot(result);
        setAllMenus(menus);
      })
      .catch((error: unknown) => {
        if (!mounted) {
          return;
        }
        router.replace(buildUnauthorizedUrl(error, pathname));
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [getMenuTreeCache, router, setMenuTreeCache]);

  useEffect(() => {
    let mounted = true;

    async function refreshSnapshot() {
      try {
        const result = await getUserAccessSnapshot();
        if (mounted) {
          setSnapshot(result);
        }
      } catch {
        // Keep the current shell snapshot if a background refresh fails.
      }
    }

    window.addEventListener(PROFILE_SNAPSHOT_UPDATED_EVENT, refreshSnapshot);

    return () => {
      mounted = false;
      window.removeEventListener(
        PROFILE_SNAPSHOT_UPDATED_EVENT,
        refreshSnapshot,
      );
    };
  }, []);

  useEffect(() => {
    setSpinning(false);
  }, [pathname]);

  const filteredMenus = useMemo(() => {
    if (snapshot) {
      return filterMenus(allMenus, snapshot);
    }
    return [];
  }, [allMenus, snapshot]);

  const activeMenu = useMemo(
    () => findActiveMenu(filteredMenus, pathname),
    [filteredMenus, pathname],
  );
  const activeRouteMenu = useMemo(
    () => findActiveMenu(allMenus, pathname),
    [allMenus, pathname],
  );
  const routeAccessDenied = Boolean(
    snapshot && activeRouteMenu && !hasMenuAccess(activeRouteMenu, snapshot),
  );

  const userName = snapshot?.name ? `${snapshot.name}` : t('common.app.guest');

  useEffect(() => {
    if (!routeAccessDenied) {
      return;
    }

    router.replace(buildRouteForbiddenUrl(pathname));
  }, [pathname, routeAccessDenied, router]);

  const onLogout = () => {
    setSpinning(true);
    authClient.signOut({
      fetchOptions: {
        onSuccess() {
          setSpinning(false);
          redirect('/login');
        },
        onError() {
          setSpinning(false);
          window.alert(t('common.shell.logoutFailed'));
        },
      },
    });
  };

  const onRouteNavigate = (
    href: string,
    event?: MouseEvent<HTMLAnchorElement>,
  ) => {
    if (event?.defaultPrevented || shouldOpenOutsideCurrentTab(event)) {
      return;
    }

    if (href !== pathname) {
      setSpinning(true);
    }
  };

  if (loading || !snapshot || routeAccessDenied) {
    return (
      <div className="content-theme theme-app flex min-h-screen items-center justify-center">
        <Spin spinning fullscreen tip={t('common.actions.loading')} />
      </div>
    );
  }

  return (
    <AccessSnapshotProvider snapshot={snapshot}>
      <div className="content-theme theme-app min-h-screen">
        <div className="pointer-events-none fixed inset-0 bg-[var(--app-backdrop)]" />
        <div className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-[linear-gradient(180deg,var(--bg-app-muted),transparent)]" />
        <Spin
          spinning={spinning}
          fullscreen
          tip={t('common.actions.loading')}
        />
        <Sidebar
          collapsed={sidebarCollapsed}
          desktopHidden={menuMode === 'topbar'}
          error={undefined}
          loading={loading}
          menus={filteredMenus}
          mobileOpen={mobileSidebarOpen}
          pathname={pathname}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onNavigate={onRouteNavigate}
          onToggleCollapsed={() => setSidebarCollapsed((current) => !current)}
        />

        <div
          className={clsx(
            'relative z-10 min-h-screen transition-[padding] duration-200 max-[960px]:pl-0',
            menuMode === 'topbar'
              ? 'pl-0'
              : sidebarCollapsed
                ? 'pl-20'
                : 'pl-72',
          )}
        >
          <ShellHeader
            activeMenu={activeMenu}
            menuMode={menuMode}
            menus={filteredMenus}
            pathname={pathname}
            userImage={snapshot.image}
            userName={userName}
            onAbout={() => setAboutOpen(true)}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onLogout={onLogout}
            onNavigate={onRouteNavigate}
          />
          <main className="p-5 max-[960px]:p-3">
            <div className="mx-auto w-full max-w-[1600px]">{children}</div>
          </main>
        </div>

        <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
      </div>
    </AccessSnapshotProvider>
  );
}

function shouldOpenOutsideCurrentTab(event?: MouseEvent<HTMLAnchorElement>) {
  if (!event) {
    return false;
  }

  return (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

function buildUnauthorizedUrl(error: unknown, redirectTo: string): string {
  const params = new URLSearchParams({ redirectTo });
  const message = getErrorMessage(error);
  const status = getErrorField(error, 'status');
  const code = getErrorField(error, 'code');
  const key = getErrorField(error, 'key');

  if (message) {
    params.set('message', message);
  }

  if (status) {
    params.set('status', status);
  }

  if (code) {
    params.set('code', code);
  }

  if (key) {
    params.set('key', key);
  }

  return `/unauthorized?${params.toString()}`;
}

function buildRouteForbiddenUrl(redirectTo: string): string {
  const params = new URLSearchParams({
    redirectTo,
    status: '403',
    code: 'PERM_001',
    key: 'error.permission.forbidden',
  });

  return `/unauthorized?${params.toString()}`;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    const message = error.message;
    if (typeof message === 'string' && message) {
      return message;
    }
  }

  if (typeof error === 'string' && error) {
    return error;
  }

  return 'Permission snapshot failed to load.';
}

function getErrorField(
  error: unknown,
  field: 'code' | 'key' | 'status',
): string | undefined {
  if (!error || typeof error !== 'object' || !(field in error)) {
    return undefined;
  }

  const value = (error as Record<'code' | 'key' | 'status', unknown>)[field];
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : undefined;
}

function findActiveMenu(
  menuItems: ShellMenuItem[],
  pathname: string,
): ShellMenuItem | undefined {
  return flattenMenus(menuItems)
    .filter((item) => item.path && matchesPath(pathname, item.path))
    .sort((left, right) => (right.path?.length ?? 0) - (left.path?.length ?? 0))
    .at(0);
}

function matchesPath(pathname: string, targetPath: string): boolean {
  return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
}

function filterMenus(
  menuItems: ShellMenuItem[],
  snapshot: UserAccessSnapshotResponseDto,
): ShellMenuItem[] {
  return menuItems
    .map((menu) => {
      const filteredChildren = menu.children
        ? filterMenus(menu.children, snapshot)
        : undefined;
      const nextMenu: ShellMenuItem = { ...menu };

      if (filteredChildren && filteredChildren.length > 0) {
        nextMenu.children = filteredChildren;
      } else {
        delete nextMenu.children;
      }

      const selfAccessible = hasMenuAccess(menu, snapshot);
      const hasAccessibleChildren = Boolean(filteredChildren?.length);

      return selfAccessible || hasAccessibleChildren ? nextMenu : null;
    })
    .filter((item): item is ShellMenuItem => item !== null);
}

function hasMenuAccess(
  menu: ShellMenuItem,
  snapshot: UserAccessSnapshotResponseDto,
): boolean {
  if (snapshot.isSuperAdmin) {
    return true;
  }

  if (!menu.permission) {
    return true;
  }

  return hasSnapshotPermission(snapshot, menu.permission);
}

function hasSnapshotPermission(
  snapshot: UserAccessSnapshotResponseDto,
  permission: string,
): boolean {
  const permissions: unknown = snapshot.permissions;

  if (permissions instanceof Set) {
    return permissions.has(permission);
  }

  return Array.isArray(permissions) && permissions.includes(permission);
}

function flattenMenus(menuItems: ShellMenuItem[]): ShellMenuItem[] {
  const result: ShellMenuItem[] = [];

  const traverse = (items: ShellMenuItem[]) => {
    for (const item of items) {
      result.push(item);

      if (item.children) {
        traverse(item.children);
      }
    }
  };

  traverse(menuItems);
  return result;
}
