'use client';

import { useI18n } from '@/i18n';
import { Menu } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { ShellMenuItem } from './menu-types';
import type { MenuMode } from './shell-preferences';
import { TopNavigation } from './top-navigation';
import { UserDropdown } from './user-dropdown';

type ShellHeaderProps = {
  activeMenu?: ShellMenuItem | undefined;
  menus: ShellMenuItem[];
  menuMode: MenuMode;
  pathname: string;
  userImage: string | undefined;
  userName: string;
  onAbout: () => void;
  onOpenMobileSidebar: () => void;
  onLogout: () => void;
  onNavigate: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
};

export function ShellHeader({
  activeMenu,
  menus,
  menuMode,
  pathname,
  userImage,
  userName,
  onAbout,
  onOpenMobileSidebar,
  onLogout,
  onNavigate,
}: ShellHeaderProps) {
  const { t } = useI18n();
  const title = activeMenu
    ? getMenuName(activeMenu, t)
    : getRouteTitle(pathname, t);

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-4 border-b border-[var(--border-soft)] bg-[var(--bg-app)] px-6 py-4 backdrop-blur-xl max-[960px]:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label={t('common.shell.openSidebar')}
          className="hidden h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-lg font-bold text-[var(--text-secondary)] shadow-[var(--shadow-card)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] max-[960px]:inline-flex"
          type="button"
          onClick={onOpenMobileSidebar}
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]">
            {t('common.app.adminWorkspace')}
          </p>
          <h1 className="truncate text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {title}
          </h1>
        </div>
      </div>

      {menuMode === 'topbar' ? (
        <TopNavigation
          items={menus}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ) : null}

      <UserDropdown
        userImage={userImage}
        userName={userName}
        onAbout={onAbout}
        onLogout={onLogout}
        onNavigate={onNavigate}
      />
    </header>
  );
}

function getRouteTitle(pathname: string, t: (key: string) => string) {
  if (pathname === '/profile') {
    return t('common.profile.title');
  }

  return t('common.app.workspace');
}

function getMenuName(item: ShellMenuItem, t: (key: string) => string) {
  const key = `menu.${item.code}`;
  const labelKey = `${key}.label`;
  const label = t(labelKey);
  if (label !== labelKey) {
    return label;
  }

  const translated = t(key);
  return translated === key ? item.name : translated;
}
