import Link from 'next/link';
import { LayoutDashboard, SearchX } from 'lucide-react';
import { ThemeToggle } from './_theme/theme-toggle';

export default function NotFoundPage() {
  return (
    <div className="theme-app px-6 py-12">
      <div className="flex justify-end">
        <ThemeToggle compact />
      </div>
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center">
        <div className="theme-card w-full max-w-lg rounded-[28px] p-8 text-center">
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-app-muted)] text-[var(--text-secondary)]">
            <SearchX className="h-7 w-7" />
          </div>
          <p className="theme-text-dim text-sm font-semibold uppercase tracking-[0.24em]">
            404
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-[var(--text-primary)]">
            Page not found
          </h1>
          <p className="theme-text-muted mt-3 text-sm">
            The page you requested does not exist or may have moved.
          </p>
          <Link
            href="/"
            className="theme-button-primary mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110"
          >
            <LayoutDashboard className="h-4 w-4" />
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
