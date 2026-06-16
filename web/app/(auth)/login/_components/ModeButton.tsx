'use client';

import clsx from 'clsx';
import type { ReactNode } from 'react';

export function ModeButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition duration-200',
        active
          ? 'border-violet-400/50 bg-[linear-gradient(135deg,rgba(91,33,182,0.5),rgba(37,99,235,0.25))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_30px_-18px_rgba(99,102,241,0.8)]'
          : 'border-white/10 bg-white/[0.03] text-white/68 hover:border-white/16 hover:bg-white/[0.06] hover:text-white',
      )}
      onClick={onClick}
      type="button"
    >
      {icon}
      {label}
    </button>
  );
}
