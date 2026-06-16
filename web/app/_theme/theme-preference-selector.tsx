'use client';

import clsx from 'clsx';
import { Check } from 'lucide-react';
import { THEME_OPTIONS } from './theme-toggle';
import { useTheme } from './theme-provider';

export function ThemePreferenceSelector() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {THEME_OPTIONS.map((option) => {
        const Icon = option.icon;
        const active = option.value === theme;

        return (
          <button
            key={option.value}
            className={clsx(
              'flex min-h-24 items-start justify-between gap-4 rounded-2xl border p-4 text-left transition',
              active
                ? 'border-[var(--border-strong)] bg-[var(--color-selected)] text-[var(--text-primary)] shadow-[var(--shadow-accent)]'
                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]',
            )}
            type="button"
            onClick={() => setTheme(option.value)}
          >
            <span className="inline-flex min-w-0 items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)]">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">
                  {option.label}
                </span>
                <span className="mt-1 block text-sm leading-6 text-[var(--text-muted)]">
                  {option.description}
                </span>
              </span>
            </span>
            {active ? (
              <Check className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
