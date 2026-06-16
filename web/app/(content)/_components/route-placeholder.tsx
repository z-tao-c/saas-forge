import { Construction } from 'lucide-react';

type RoutePlaceholderProps = {
  title: string;
  description?: string;
};

export function RoutePlaceholder({
  title,
  description = 'This page has not been implemented yet.',
}: RoutePlaceholderProps) {
  return (
    <section className="grid gap-4">
      <div className="theme-card grid min-h-64 place-items-center rounded-2xl p-8 text-center">
        <div>
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--accent-soft)] text-[var(--text-primary)]">
            <Construction className="h-6 w-6" />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]">
            Placeholder
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
