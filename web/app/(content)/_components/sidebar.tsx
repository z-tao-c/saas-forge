'use client';

import clsx from 'clsx';
import { useI18n } from '@/i18n';
import type { MouseEvent } from 'react';
import { ChevronLeft, ChevronRight, Loader2, ShieldCheck } from 'lucide-react';
import type { ShellMenuItem } from './menu-types';
import { MenuTree } from './menu-tree';

type SidebarProps = {
  menus: ShellMenuItem[];
  pathname: string;
  collapsed: boolean;
  mobileOpen: boolean;
  loading: boolean;
  error?: string | undefined;
  desktopHidden?: boolean;
  onNavigate: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
};

export function Sidebar({
  menus,
  pathname,
  collapsed,
  mobileOpen,
  loading,
  error,
  desktopHidden = false,
  onNavigate,
  onToggleCollapsed,
  onCloseMobile,
}: SidebarProps) {
  const { t } = useI18n();
  const handleNavigate = (
    href: string,
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    onNavigate(href, event);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen ? (
        <button
          aria-label={t('common.shell.closeSidebarOverlay')}
          className="fixed inset-0 z-30 hidden bg-[color-mix(in_srgb,var(--bg-app)_55%,transparent)] backdrop-blur-sm max-[960px]:block"
          type="button"
          onClick={onCloseMobile}
        />
      ) : null}

      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[var(--border-soft)] bg-[var(--bg-elevated)] px-3 py-4 text-[var(--text-primary)] shadow-[var(--shadow-card)] backdrop-blur-xl transition-all duration-200',
          desktopHidden && 'min-[961px]:hidden',
          collapsed ? 'w-20' : 'w-72',
          'max-[960px]:w-[min(84vw,320px)] max-[960px]:transition-transform',
          mobileOpen
            ? 'max-[960px]:translate-x-0'
            : 'max-[960px]:-translate-x-full',
        )}
      >
        <div
          className={clsx(
            'flex min-h-12 items-center gap-3 px-2',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <div className={clsx('min-w-0', collapsed && 'hidden')}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]">
              SaaS Forge
            </p>
            <h2 className="truncate text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              {t('common.shell.admin')}
            </h2>
          </div>
          <button
            aria-label={
              collapsed
                ? t('common.shell.expandSidebar')
                : t('common.shell.collapseSidebar')
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            type="button"
            onClick={onToggleCollapsed}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="mt-6 min-h-0 flex-1 overflow-y-auto pr-1 overflow-x-hidden">
          <MenuTree
            collapsed={collapsed}
            items={menus}
            pathname={pathname}
            onNavigate={handleNavigate}
            onToggleCollapsed={onToggleCollapsed}
          />
        </div>

        {!collapsed ? (
          <div className="mt-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                {t('common.shell.access')}
              </span>
            </p>
            <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-[var(--text-secondary)]">
              {loading ? (
                <Loader2 className="mt-1 h-4 w-4 animate-spin" />
              ) : null}
              <span>
                {loading
                  ? t('permission.loading')
                  : (error ?? t('common.shell.menusPermissionHint'))}
              </span>
            </p>
          </div>
        ) : null}
      </aside>
    </>
  );
}
