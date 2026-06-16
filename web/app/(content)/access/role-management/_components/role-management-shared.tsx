'use client';

import clsx from 'clsx';
import { ModalPortal } from '@/components/ui/modal';
import { useI18n } from '@/i18n';
import { CheckCircle2, CircleSlash, Loader2, Trash2, X } from 'lucide-react';
import type { ReactNode } from 'react';

export function DialogFrame({
  title,
  children,
  wide,
  onClose,
}: {
  title: string;
  children: ReactNode;
  wide?: boolean | undefined;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 grid place-items-center bg-[color-mix(in_srgb,var(--bg-app)_72%,transparent)] px-4 py-6 backdrop-blur-[2px]">
        <section
          className={clsx(
            'theme-card grid max-h-[calc(100vh-3rem)] w-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg',
            wide ? 'max-w-6xl' : 'max-w-lg',
          )}
        >
          <div className="border-b border-[var(--border-soft)] bg-[var(--bg-app-muted)] px-5 py-4">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {title}
              </h2>
              <button
                className="grid h-8 w-8 place-items-center rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                aria-label={t('common.actions.close')}
                type="button"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="min-h-0 overflow-y-auto p-5">{children}</div>
        </section>
      </div>
    </ModalPortal>
  );
}

export function ActionButton({
  children,
  danger,
  disabled,
  title,
  icon,
  onClick,
}: {
  children: ReactNode;
  danger?: boolean | undefined;
  disabled?: boolean | undefined;
  title?: string | undefined;
  icon?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      className={clsx(
        'inline-flex h-10 items-center justify-center rounded-md border px-3 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:border-[var(--border-soft)] disabled:bg-[var(--bg-surface)] disabled:text-[var(--text-muted)] disabled:opacity-45',
        danger
          ? 'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800'
          : 'theme-button-secondary',
      )}
      disabled={disabled}
      title={title}
      type="button"
      onClick={onClick}
    >
      {icon ? <span className="mr-2 inline-flex">{icon}</span> : null}
      {children}
    </button>
  );
}

export function PanelState({
  text,
  icon,
  actionLabel,
  actionIcon,
  onAction,
}: {
  text: string;
  icon?: ReactNode;
  actionLabel?: string;
  actionIcon?: ReactNode;
  onAction?: () => void;
}) {
  return (
    <div className="grid min-h-56 place-items-center p-8 text-center">
      <div>
        <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-[var(--bg-app-muted)] text-[var(--text-muted)]">
          {icon ?? <CircleSlash className="h-5 w-5" />}
        </div>
        <p className="text-sm font-semibold text-[var(--text-secondary)]">
          {text}
        </p>
        {actionLabel && onAction ? (
          <button
            className="theme-button-secondary mt-3 inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold transition"
            type="button"
            onClick={onAction}
          >
            {actionIcon ? <span className="mr-2">{actionIcon}</span> : null}
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  danger,
  pending,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean | undefined;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { t } = useI18n();
  return (
    <DialogFrame title={title} onClose={onCancel}>
      <div className="grid gap-5">
        <p className="text-sm leading-6 text-[var(--text-secondary)]">
          {message}
        </p>
        <div className="flex justify-end gap-2">
          <button
            className="theme-button-secondary h-10 rounded-md px-4 text-sm font-semibold transition"
            disabled={pending}
            type="button"
            onClick={onCancel}
          >
            <X className="mr-2 inline h-4 w-4" />
            {t('common.actions.cancel')}
          </button>
          <button
            className={clsx(
              'h-10 rounded-md px-4 text-sm font-semibold text-[var(--accent-foreground)] shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50',
              danger ? 'bg-rose-600 hover:bg-rose-700' : 'theme-button-primary',
            )}
            disabled={pending}
            type="button"
            onClick={onConfirm}
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
                {t('common.actions.submitting')}
              </>
            ) : (
              <>
                {danger ? (
                  <Trash2 className="mr-2 inline h-4 w-4" />
                ) : (
                  <CheckCircle2 className="mr-2 inline h-4 w-4" />
                )}
                {confirmLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </DialogFrame>
  );
}
