'use client';

import clsx from 'clsx';
import { useI18n } from '@/i18n';
import type { MouseEvent } from 'react';
import {
  ChevronDown,
  ChevronRight,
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
import { useEffect, useState } from 'react';
import type { ShellMenuItem } from './menu-types';

type MenuTreeProps = {
  items: ShellMenuItem[];
  pathname: string;
  collapsed: boolean;
  onNavigate: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  onToggleCollapsed: () => void;
};

type MenuTreeNodeProps = {
  item: ShellMenuItem;
  pathname: string;
  collapsed: boolean;
  level: number;
  onNavigate: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  onToggleCollapsed: () => void;
};

export function MenuTree({
  items,
  pathname,
  collapsed,
  onNavigate,
  onToggleCollapsed,
}: MenuTreeProps) {
  return (
    <nav className="grid gap-1.5">
      {items.map((item) => (
        <MenuTreeNode
          key={item.code}
          collapsed={collapsed}
          item={item}
          level={0}
          pathname={pathname}
          onNavigate={onNavigate}
          onToggleCollapsed={onToggleCollapsed}
        />
      ))}
    </nav>
  );
}

function MenuTreeNode({
  item,
  pathname,
  collapsed,
  level,
  onNavigate,
  onToggleCollapsed,
}: MenuTreeNodeProps) {
  const { t } = useI18n();
  const hasChildren = Boolean(item.children?.length);
  const active = isMenuActive(item, pathname);
  const directActive = item.path ? matchesPath(pathname, item.path) : false;
  const [open, setOpen] = useState(active);

  useEffect(() => {
    if (active) {
      setOpen(true);
    }
  }, [active]);

  const content = (
    <>
      <span
        className={clsx(
          'grid h-8 w-8 shrink-0 place-items-center rounded-xl border text-xs font-bold transition',
          active
            ? 'border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--text-primary)] shadow-[var(--shadow-accent)]'
            : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
        )}
      >
        {renderMenuIcon(item.icon)}
      </span>
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate text-left">
            {getMenuName(item, t)}
          </span>
          {hasChildren ? (
            open ? (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
            ) : (
              <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
            )
          ) : null}
        </>
      ) : null}
    </>
  );

  const itemClassName = clsx(
    'relative flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r-full before:content-[""]',
    level > 0 && !collapsed && 'pl-6',
    active
      ? 'bg-[var(--color-selected)] text-[var(--text-primary)] shadow-[var(--shadow-accent)] before:bg-[var(--color-primary)]'
      : 'text-[var(--text-secondary)] before:bg-transparent hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]',
    directActive && 'ring-1 ring-[var(--accent-ring)]',
    collapsed && 'justify-center px-2',
  );

  const openTreeNode = () => {
    if (collapsed) {
      onToggleCollapsed();
      if (!open) {
        setOpen(true);
      }
    } else {
      setOpen((current) => !current);
    }
  };

  return (
    <div className="grid gap-1">
      {hasChildren ? (
        <button
          aria-expanded={open}
          className={itemClassName}
          title={collapsed ? getMenuName(item, t) : undefined}
          type="button"
          onClick={openTreeNode}
        >
          {content}
        </button>
      ) : item.path ? (
        <Link
          className={itemClassName}
          href={item.path}
          title={collapsed ? getMenuName(item, t) : undefined}
          onClick={(event) => onNavigate(item.path!, event)}
        >
          {content}
        </Link>
      ) : null}

      {hasChildren && open && !collapsed ? (
        <div className="grid gap-1 border-l border-[var(--border-soft)] pl-3">
          {item.children?.map((child) => (
            <MenuTreeNode
              key={child.code}
              collapsed={collapsed}
              item={child}
              level={level + 1}
              pathname={pathname}
              onNavigate={onNavigate}
              onToggleCollapsed={onToggleCollapsed}
            />
          ))}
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

function renderMenuIcon(icon: ShellMenuItem['icon']) {
  const Icon =
    typeof icon === 'string' ? (menuIconMap[icon] ?? Folder) : Folder;
  return <Icon className="h-4 w-4" />;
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
