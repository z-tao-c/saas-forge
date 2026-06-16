'use client';

export function UserRoleBadge({ name }: { name: string }) {
  return (
    <span className="rounded-md bg-[color-mix(in_srgb,var(--color-primary)_14%,transparent)] px-2 py-1 text-xs font-medium text-[var(--color-primary)]">
      {name}
    </span>
  );
}
