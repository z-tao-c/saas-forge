'use client';

import Link from 'next/link';
import { Home, LogIn, ShieldAlert } from 'lucide-react';
import { useI18n } from '@/i18n';

type UnauthorizedContentProps = {
  message?: string | undefined;
  code?: string | undefined;
  errorKey?: string | undefined;
  status?: string | undefined;
  redirectTo: string;
};

export function UnauthorizedContent({
  message,
  code,
  errorKey,
  status,
  redirectTo,
}: UnauthorizedContentProps) {
  const { has, t } = useI18n();
  const translatedMessage = errorKey && has(errorKey)
    ? t(errorKey)
    : message;

  return (
    <section className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl items-center">
      <div className="theme-card w-full rounded-[28px] p-8 text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-rose-400/20 bg-rose-500/10 text-rose-200">
          <ShieldAlert className="h-7 w-7" />
        </div>

        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-300">
          Unauthorized
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-[var(--text-primary)]">
          Access denied
        </h1>
        <p className="theme-text-muted mt-3 text-sm leading-6">
          You do not have permission to access this workspace area.
        </p>

        {translatedMessage ? (
          <div className="mt-5 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 text-left text-sm leading-6 text-rose-100">
            <p className="font-semibold text-rose-50">Error detail</p>
            <p className="mt-1 break-words">{translatedMessage}</p>
            {code || status ? (
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-rose-200/80">
                {[
                  status ? `Status ${status}` : null,
                  code ? `Code ${code}` : null,
                ]
                  .filter(Boolean)
                  .join(' / ')}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link
            href={`/login?redirectTo=${encodeURIComponent(redirectTo)}`}
            className="theme-button-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110"
          >
            <LogIn className="h-4 w-4" />
            Sign in
          </Link>
          <Link
            href="/"
            className="theme-button-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
        </div>
      </div>
    </section>
  );
}
