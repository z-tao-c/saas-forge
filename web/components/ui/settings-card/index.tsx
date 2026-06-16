import type { ReactNode } from 'react';

type SettingsCardProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  overflow?: 'hidden' | 'visible';
  density?: 'default' | 'compact';
};

export function SettingsCard({
  title,
  description,
  action,
  children,
  overflow = 'hidden',
  density = 'default',
}: SettingsCardProps) {
  const headerPadding = density === 'compact' ? 'px-5 py-4' : 'px-6 py-5';
  const bodyPadding = density === 'compact' ? 'p-5' : 'p-6';
  const titleSize = density === 'compact' ? 'text-base' : 'text-lg';
  const descriptionSize = density === 'compact' ? 'text-xs' : 'text-sm';

  return (
    <section
      className={`${overflow === 'visible' ? 'overflow-visible' : 'overflow-hidden'} rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] shadow-[var(--shadow-card)]`}
    >
      <div
        className={`flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-soft)] ${headerPadding}`}
      >
        <div className="min-w-0">
          <h2
            className={`${titleSize} font-semibold tracking-tight text-[var(--text-primary)]`}
          >
            {title}
          </h2>
          {description ? (
            <p
              className={`mt-1 ${descriptionSize} leading-5 text-[var(--text-secondary)]`}
            >
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={bodyPadding}>{children}</div>
    </section>
  );
}
