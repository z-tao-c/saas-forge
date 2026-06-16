'use client';

import { useI18n } from '@/i18n';
import { Info, X } from 'lucide-react';
import { systemInfo } from './system-info';

type AboutDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function AboutDialog({ open, onClose }: AboutDialogProps) {
  const { t } = useI18n();

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[color-mix(in_srgb,var(--bg-app)_72%,transparent)] px-4 backdrop-blur-[2px]">
      <section
        aria-modal="true"
        className="theme-card w-full max-w-md overflow-hidden rounded-[28px]"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-soft)] bg-[var(--bg-app-muted)] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl border border-[var(--border-soft)] bg-[var(--accent-soft)] text-[var(--text-primary)]">
              <Info className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase text-[var(--text-muted)]">
                {t('common.shell.about')}
              </p>
              <h2 className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                {t('common.shell.aboutSystem')}
              </h2>
            </div>
          </div>
          <button
            aria-label={t('common.shell.closeAbout')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            type="button"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="grid gap-3 p-5 text-sm">
          <div className="flex items-center justify-between gap-4 border-b border-[var(--border-soft)] pb-3">
            <dt className="font-semibold text-[var(--text-secondary)]">
              {t('common.shell.systemName')}
            </dt>
            <dd className="text-right font-bold text-[var(--text-primary)]">
              {systemInfo.name}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-[var(--border-soft)] pb-3">
            <dt className="font-semibold text-[var(--text-secondary)]">
              {t('common.shell.version')}
            </dt>
            <dd className="text-right font-bold text-[var(--text-primary)]">
              {systemInfo.version}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-[var(--border-soft)] pb-3">
            <dt className="font-semibold text-[var(--text-secondary)]">
              {t('common.shell.buildTime')}
            </dt>
            <dd className="text-right font-bold text-[var(--text-primary)]">
              {systemInfo.buildTime}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="font-semibold text-[var(--text-secondary)]">
              {t('common.shell.runtime')}
            </dt>
            <dd className="text-right font-bold text-[var(--text-primary)]">
              {systemInfo.runtime}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
