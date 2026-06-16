import clsx from 'clsx';
import type { ReactNode } from 'react';

export function HintPanel({
  children,
  title,
  tone = 'default',
}: {
  children: ReactNode;
  title?: string;
  tone?: 'default' | 'info';
}) {
  return (
    <div
      className={clsx(
        'rounded-2xl border px-4 py-3 text-sm leading-6',
        tone === 'info'
          ? 'border-cyan-400/20 bg-cyan-400/10 text-cyan-50'
          : 'border-white/10 bg-white/[0.04] text-white/60',
      )}
    >
      {title ? (
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/50">
          {title}
        </div>
      ) : null}
      {children}
    </div>
  );
}
