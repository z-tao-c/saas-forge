'use client';

import clsx from 'clsx';
import { useI18n } from '@/i18n';
import { Check, Monitor, MoonStar, SunMedium } from 'lucide-react';
import { useState } from 'react';
import { useTheme, type ThemePreference } from './theme-provider';

export const THEME_OPTIONS: Array<{
  icon: typeof SunMedium;
  label: string;
  description: string;
  value: ThemePreference;
}> = [
  {
    icon: MoonStar,
    label: 'Dark Pro',
    description: 'Calm dark workspace',
    value: 'dark-pro',
  },
  {
    icon: SunMedium,
    label: 'Light Pro',
    description: 'Clean light workspace',
    value: 'light-pro',
  },
  {
    icon: Monitor,
    label: 'System',
    description: 'Follow system theme',
    value: 'system',
  },
];

type ThemeToggleProps = {
  compact?: boolean;
  align?: 'left' | 'right';
};

export function ThemeToggle({
  compact = false,
  align = 'right',
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const activeTheme =
    THEME_OPTIONS.find((option) => option.value === theme) ?? THEME_OPTIONS[0]!;
  const ActiveIcon = activeTheme.icon;

  return (
    <div className="relative">
      <button
        aria-expanded={open}
        className={clsx(
          'inline-flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-card)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]',
          compact ? 'h-10 px-3' : 'h-11 px-4',
        )}
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <ActiveIcon className="h-4 w-4 text-[var(--text-secondary)]" />
        {!compact ? (
          <span className="text-sm font-medium text-[var(--text-secondary)]">
            {t('common.theme.title')}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          className={clsx(
            'absolute top-[calc(100%+0.5rem)] z-40 min-w-56 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] p-1.5 shadow-[0_28px_70px_-28px_rgba(0,0,0,0.65)] backdrop-blur-xl',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {THEME_OPTIONS.map((option) => {
            const OptionIcon = option.icon;
            const active = option.value === theme;

            return (
              <button
                key={option.value}
                className={clsx(
                  'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition',
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]',
                )}
                type="button"
                onClick={() => {
                  setTheme(option.value);
                  setOpen(false);
                }}
              >
                <span className="inline-flex min-w-0 items-start gap-3">
                  <OptionIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-medium">
                      {getThemeLabel(option.value, t)}
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                      {getThemeDescription(option.value, t)}
                    </span>
                  </span>
                </span>
                {active ? <Check className="h-4 w-4" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function getThemeLabel(value: ThemePreference, t: (key: string) => string) {
  const keys: Record<ThemePreference, string> = {
    'dark-pro': 'common.theme.darkPro',
    'light-pro': 'common.theme.lightPro',
    system: 'common.theme.system',
  };

  return t(keys[value]);
}

function getThemeDescription(
  value: ThemePreference,
  t: (key: string) => string,
) {
  const keys: Record<ThemePreference, string> = {
    'dark-pro': 'common.theme.darkProDescription',
    'light-pro': 'common.theme.lightProDescription',
    system: 'common.theme.systemDescription',
  };

  return t(keys[value]);
}
