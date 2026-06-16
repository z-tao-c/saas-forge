'use client';

import { RefreshCw, TriangleAlert } from 'lucide-react';
import { ThemeToggle } from './_theme/theme-toggle';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="theme-app px-6 py-12">
        <div className="flex justify-end">
          <ThemeToggle compact />
        </div>
        <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center">
          <div className="theme-card w-full max-w-lg rounded-[28px] p-8 text-center">
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-rose-400/20 bg-rose-500/10 text-rose-200">
              <TriangleAlert className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-300">
              Something went wrong
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[var(--text-primary)]">
              We hit an unexpected error
            </h1>
            <p className="theme-text-muted mt-3 text-sm">
              {error.message || 'Please try again in a moment.'}
            </p>
            <button
              type="button"
              onClick={reset}
              className="theme-button-primary mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
