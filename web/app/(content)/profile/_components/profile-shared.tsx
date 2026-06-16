'use client';

import { Select } from '@/components/ui';
import clsx from 'clsx';
import { BadgeCheck, BadgeX } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function SettingsRow({
  icon: Icon,
  title,
  description,
  right,
}: {
  description?: string;
  icon: LucideIcon;
  right?: ReactNode;
  title: string;
}) {
  return (
    <div className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
            {title}
          </span>
          {description ? (
            <span className="mt-1 block truncate text-xs leading-5 text-[var(--text-secondary)]">
              {description}
            </span>
          ) : null}
        </span>
      </div>
      {right ? <div className="sm:shrink-0">{right}</div> : null}
    </div>
  );
}

export function InlineStatus({
  label,
  verified,
}: {
  label: string;
  verified: boolean;
}) {
  const Icon = verified ? BadgeCheck : BadgeX;

  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center gap-1 text-xs font-semibold',
        verified ? 'text-emerald-500' : 'text-[var(--text-muted)]',
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}

export function StatusAction({
  status,
  verified,
  action,
  disabled,
  onAction,
  title,
}: {
  action: string;
  disabled?: boolean;
  onAction?: () => void;
  status: string;
  title?: string | undefined;
  verified: boolean;
}) {
  const tooltipId = title
    ? `status-action-tooltip-${action.replace(/\s+/g, '-').toLowerCase()}`
    : undefined;

  return (
    <span className="flex items-center justify-between gap-4 sm:w-[310px]">
      <InlineStatus label={status} verified={verified} />
      <span className="group relative inline-flex">
        <button
          aria-describedby={tooltipId}
          className="inline-flex h-9 min-w-20 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          disabled={disabled}
          onClick={onAction}
          type="button"
        >
          {action}
        </button>
        {title ? (
          <span
            className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 w-max max-w-56 translate-y-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium leading-5 text-[var(--text-primary)] opacity-0 shadow-lg shadow-black/10 transition group-hover:translate-y-0 group-hover:opacity-100"
            id={tooltipId}
            role="tooltip"
          >
            {title}
          </span>
        ) : null}
      </span>
    </span>
  );
}

export function SelectControl({
  value,
  onChange,
  children,
}: {
  children: ReactNode;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <Select
      className="h-10 min-w-32 rounded-xl"
      value={value}
      onValueChange={onChange}
    >
      {children}
    </Select>
  );
}

export function AccessMetricCard({
  accent,
  description,
  icon: Icon,
  label,
  value,
  valueClassName,
}: {
  accent: 'blue' | 'green' | 'orange' | 'violet';
  description?: string;
  icon: LucideIcon;
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3">
      <span
        className={clsx(
          'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
          accent === 'blue' && 'bg-blue-500/10 text-blue-500',
          accent === 'green' && 'bg-emerald-500/10 text-emerald-500',
          accent === 'orange' && 'bg-orange-500/10 text-orange-500',
          accent === 'violet' && 'bg-violet-500/10 text-violet-500',
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-semibold text-[var(--text-muted)]">
          {label}
        </span>
        <span
          className={clsx(
            'mt-0.5 block whitespace-normal break-words font-bold text-[var(--text-primary)]',
            valueClassName ?? 'text-base leading-5',
          )}
        >
          {value}
        </span>
        {description ? (
          <span className="mt-0.5 block truncate text-xs text-[var(--text-secondary)]">
            {description}
          </span>
        ) : null}
      </span>
    </div>
  );
}
