'use client';

import clsx from 'clsx';
import { useI18n } from '@/i18n';
import { ChevronDown, Info, LogOut, UserRound } from 'lucide-react';
import Link from 'next/link';
import type { MouseEvent } from 'react';
import { useState } from 'react';

type UserDropdownProps = {
  userImage: string | undefined;
  userName: string;
  onAbout: () => void;
  onLogout: () => void;
  onNavigate: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
};

export function UserDropdown({
  userImage,
  userName,
  onAbout,
  onLogout,
  onNavigate,
}: UserDropdownProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        aria-expanded={open}
        className={clsx(
          'inline-flex min-h-11 items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] shadow-[var(--shadow-card)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]',
          open &&
            'border-[var(--border-strong)] ring-4 ring-[var(--accent-ring)]',
        )}
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-2xl border border-[var(--color-primary-hover)] bg-[var(--color-primary)] text-xs font-bold text-white shadow-[var(--shadow-accent)]">
          {userImage ? (
            <img
              alt={userName}
              className="h-full w-full object-cover"
              src={userImage}
            />
          ) : (
            (userName[0] ?? '?').toUpperCase()
          )}
        </span>
        <span className="max-[640px]:hidden">{userName}</span>
        <ChevronDown
          className={clsx(
            'h-4 w-4 text-[var(--text-muted)] transition',
            open && 'rotate-180',
          )}
        />
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+0.5rem)] z-30 w-52 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] py-2 text-sm shadow-[var(--shadow-card)] backdrop-blur-xl">
          <Link
            className="flex items-center gap-3 px-4 py-2.5 font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            href="/profile"
            onClick={(event) => {
              setOpen(false);
              onNavigate('/profile', event);
            }}
          >
            <UserRound className="h-4 w-4 text-[var(--text-muted)]" />
            {t('common.shell.profile')}
          </Link>
          <button
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            type="button"
            onClick={onLogout}
          >
            <LogOut className="h-4 w-4 text-[var(--text-muted)]" />
            {t('common.shell.logout')}
          </button>
          <button
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            type="button"
            onClick={() => {
              setOpen(false);
              onAbout();
            }}
          >
            <Info className="h-4 w-4 text-[var(--text-muted)]" />
            {t('common.shell.aboutSystem')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
