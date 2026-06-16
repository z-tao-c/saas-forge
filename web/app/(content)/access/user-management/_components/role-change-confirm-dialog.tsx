'use client';

import { ModalPortal } from '@/components/ui/modal';
import { useI18n } from '@/i18n';
import { CircleAlert } from 'lucide-react';
import type { ConfirmationState } from '../_types/user-management.types';
import { textButtonClass } from './user-management-classes';

export function RoleChangeConfirmDialog({
  confirmation,
  pending,
  onClose,
}: {
  confirmation: ConfirmationState;
  pending: boolean;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const addText = confirmation.changes.addNames.join(', ');
  const removeText = confirmation.changes.removeNames.join(', ');
  const highRankText = confirmation.changes.highRankRemoveNames.join(', ');
  const danger = confirmation.intent === 'danger';

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[60] grid place-items-center bg-[color-mix(in_srgb,var(--bg-app)_78%,transparent)] px-4 py-6 backdrop-blur-md">
        <section className="theme-card grid max-h-[calc(100vh-3rem)] w-full max-w-lg grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-lg">
          <div className="border-b border-[var(--border-soft)] px-6 py-5">
            <h2 className="text-xl font-semibold">{confirmation.title}</h2>
            <p className="mt-2 text-sm leading-6 theme-text-muted">
              {confirmation.description}
            </p>
          </div>

          <div className="grid min-h-0 gap-4 overflow-y-auto px-6 py-5">
            {highRankText ? (
              <div className="flex gap-3 rounded-lg border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-500">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">
                    {t('role.changeConfirm.highRankRemoved')}
                  </p>
                  <p className="mt-1 break-words">{highRankText}</p>
                </div>
              </div>
            ) : null}

            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4">
              <p className="text-sm font-semibold">
                {t('role.changeConfirm.changeSummary')}
              </p>
              <div className="mt-3 grid gap-2 text-sm">
                <p className="break-words text-emerald-500">
                  <span className="font-semibold">
                    {t('common.change.added')}:
                  </span>
                  {addText || (
                    <span className="theme-text-muted">
                      {t('common.value.none')}
                    </span>
                  )}
                </p>
                <p className="break-words text-rose-500">
                  <span className="font-semibold">
                    {t('common.change.removed')}:
                  </span>
                  {removeText || (
                    <span className="theme-text-muted">
                      {t('common.value.none')}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] px-6 py-4">
            <button
              className={textButtonClass}
              disabled={pending}
              type="button"
              onClick={onClose}
            >
              {t('common.actions.cancel')}
            </button>
            <button
              className={
                danger
                  ? 'inline-flex h-10 items-center justify-center rounded-lg bg-rose-500 px-4 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50'
                  : 'theme-button-primary inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50'
              }
              disabled={pending}
              type="button"
              onClick={confirmation.onConfirm}
            >
              {pending ? t('common.actions.saving') : confirmation.confirmLabel}
            </button>
          </div>
        </section>
      </div>
    </ModalPortal>
  );
}
