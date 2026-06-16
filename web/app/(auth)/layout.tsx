import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="theme-app relative flex min-h-screen items-center justify-center overflow-hidden px-0 py-0">
      <div className="flex w-full justify-center">{children}</div>
    </div>
  );
}
