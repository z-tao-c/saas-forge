import clsx from 'clsx';

export function AuditOutcomeBadge({
  outcome,
  label,
}: {
  outcome: string;
  label?: string | undefined;
}) {
  const success = outcome === 'success';

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        success
          ? 'bg-emerald-500/12 text-emerald-500'
          : 'bg-rose-500/12 text-rose-500',
      )}
    >
      <span
        className={clsx(
          'h-1.5 w-1.5 rounded-full',
          success ? 'bg-emerald-500' : 'bg-rose-500',
        )}
      />
      {label ?? outcome}
    </span>
  );
}

export function AuditCodeBadge({ value }: { value: string }) {
  return (
    <span
      className="inline-flex max-w-full items-center rounded-md bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]"
      title={value}
    >
      <span className="truncate">{value}</span>
    </span>
  );
}
