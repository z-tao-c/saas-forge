'use client';

import type { ReactNode } from 'react';

export function DetailRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[90px_minmax(0,1fr)] gap-4 text-sm">
      <span className="theme-text-muted">{label}:</span>
      <span className="min-w-0 break-words">{value}</span>
    </div>
  );
}
