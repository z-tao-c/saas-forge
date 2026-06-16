'use client';

import clsx from 'clsx';
import { useI18n } from '@/i18n';
import {
  ChevronDown,
  FileClock,
  Folder,
  KeyRound,
  LayoutDashboard,
  Menu,
  Settings,
  Shield,
  ShieldCheck,
  UserCog,
  UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { MouseEvent } from 'react';
import { useState } from 'react';
import type { ShellMenuItem } from './menu-types';

type TopNavigationProps = {
  items: ShellMenuItem[];
  pathname: string;
  onNavigate: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
};

export function TopNavigation({
  items,
  pathname,
  onNavigate,
}: TopNavigationProps) {
  return (
    <nav className="hidden min-w-0 flex-1 items-center gap-1 min-[961px]:flex">
      {items.map((item) => (
        <TopNavigationItem
          key={item.code}
          item={item}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

function TopNavigationItem({
  item,
  pathname,
  onNavigate,
}: {
  item: ShellMenuItem;
  pathname: string;
  onNavigate: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const hasChildren = Boolean(item.children?.length);
  const active = isMenuActive(item, pathname);
  const Icon = getMenuIcon(item.icon);
  const itemClassName = clsx(
    'inline-flex h-11 max-w-52 items-center gap-2 rounded-2xl px-3 text-sm font-semibold transition',
    active
      ? 'bg-[var(--color-selected)] text-[var(--text-primary)] shadow-[var(--shadow-accent)]'
      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]',
  );

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {hasChildren ? (
        <button
          aria-expanded={open}
          className={itemClassName}
          type="button"
          onClick={() => setOpen((current) => !current)}
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate">{getMenuName(item, t)}</span>
          <ChevronDown
            className={clsx(
              'h-4 w-4 shrink-0 transition',
              open && 'rotate-180',
            )}
          />
        </button>
      ) : item.path ? (
        <Link
          className={itemClassName}
          href={item.path}
          onClick={(event) => onNavigate(item.path!, event)}
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate">{getMenuName(item, t)}</span>
        </Link>
      ) : null}

      {hasChildren && open ? (
        <div className="absolute left-0 top-full z-30 min-w-64 pt-2">
          <div className="grid gap-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] p-2 shadow-[var(--shadow-card)] backdrop-blur-xl">
            {flattenChildren(item).map((child) => {
              if (!child.path) {
                return null;
              }

              const ChildIcon = getMenuIcon(child.icon);
              const childActive = matchesPath(pathname, child.path);

              return (
                <Link
                  key={child.code}
                  className={clsx(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                    childActive
                      ? 'bg-[var(--color-selected)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]',
                  )}
                  href={child.path}
                  onClick={(event) => {
                    setOpen(false);
                    onNavigate(child.path!, event);
                  }}
                >
                  <ChildIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  <span>{getMenuName(child, t)}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function isMenuActive(item: ShellMenuItem, pathname: string): boolean {
  if (item.path && matchesPath(pathname, item.path)) {
    return true;
  }

  return item.children?.some((child) => isMenuActive(child, pathname)) ?? false;
}

function matchesPath(pathname: string, targetPath: string): boolean {
  return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
}

function flattenChildren(item: ShellMenuItem): ShellMenuItem[] {
  const result: ShellMenuItem[] = [];

  const visit = (items: ShellMenuItem[]) => {
    for (const child of items) {
      result.push(child);
      if (child.children) {
        visit(child.children);
      }
    }
  };

  visit(item.children ?? []);
  return result;
}

function getMenuIcon(icon: ShellMenuItem['icon']) {
  return typeof icon === 'string' ? (menuIconMap[icon] ?? Folder) : Folder;
}

const menuIconMap: Record<string, LucideIcon> = {
  FileClock,
  KeyRound,
  LayoutDashboard,
  Menu,
  Settings,
  Shield,
  ShieldCheck,
  UserCog,
  UsersRound,
};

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
