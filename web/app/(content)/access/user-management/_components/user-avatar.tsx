'use client';

import type { UserListItemDto } from '@saas-forge/contracts/access/user';

export function UserAvatar({
  user,
  size = 'md',
}: {
  user: UserListItemDto;
  size?: 'md' | 'lg';
}) {
  const className = size === 'lg' ? 'h-16 w-16 text-lg' : 'h-10 w-10 text-sm';

  if (user.image) {
    return (
      <img
        src={user.image}
        alt={user.name}
        className={`${className} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      className={`${className} inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--bg-elevated)] font-semibold text-[var(--color-primary)]`}
    >
      {user.name.slice(0, 1).toUpperCase()}
    </span>
  );
}
