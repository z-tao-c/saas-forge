'use client';

import { ModalPortal } from '@/components/ui/modal';
import { useI18n } from '@/i18n';
import {
  addMinutes,
  fromDatetimeLocalValue,
  toDatetimeLocalValue,
} from '@/lib/utils/date-time';
import {
  Ban,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  LockOpen,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { UserStatusAction } from '../_types/user-management.types';
import {
  filterInputClass,
  iconButtonClass,
  primaryButtonClass,
  textButtonClass,
} from './user-management-classes';

function getUserStatusDialogMeta(action: UserStatusAction) {
  switch (action) {
    case 'enable':
      return {
        titleKey: 'user.statusDialog.enableTitle',
        verbKey: 'user.statusDialog.enableVerb',
        confirmKey: 'user.statusDialog.confirmEnable',
        icon: <CheckCircle2 className="h-4 w-4" />,
      };
    case 'disable':
      return {
        titleKey: 'user.statusDialog.disableTitle',
        verbKey: 'user.statusDialog.disableVerb',
        confirmKey: 'user.statusDialog.confirmDisable',
        icon: <Ban className="h-4 w-4" />,
      };
    case 'lock':
      return {
        titleKey: 'user.statusDialog.lockTitle',
        verbKey: 'user.statusDialog.lockVerb',
        confirmKey: 'user.statusDialog.confirmLock',
        icon: <LockKeyhole className="h-4 w-4" />,
      };
    case 'unlock':
      return {
        titleKey: 'user.statusDialog.unlockTitle',
        verbKey: 'user.statusDialog.unlockVerb',
        confirmKey: 'user.statusDialog.confirmUnlock',
        icon: <LockOpen className="h-4 w-4" />,
      };
  }
}

export function UserStatusActionDialog({
  action,
  subject,
  pending,
  onClose,
  onSubmit,
}: {
  action: UserStatusAction;
  subject: string;
  pending: boolean;
  onClose: () => void;
  onSubmit: (reason: string, lockedUntil?: string) => void;
}) {
  const { t } = useI18n();
  const defaultDate = useMemo(() => addMinutes(new Date(), 15), []);
  const [datetime, setDatetime] = useState(toDatetimeLocalValue(defaultDate));
  const [second, setSecond] = useState(
    String(defaultDate.getSeconds()).padStart(2, '0'),
  );
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();
  const actionMeta = getUserStatusDialogMeta(action);

  function submit() {
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      setError(t('user.statusDialog.reasonRequired'));
      return;
    }

    if (action === 'lock') {
      const date = fromDatetimeLocalValue(datetime, Number(second));
      if (!date || Number.isNaN(date.getTime())) {
        setError(t('user.statusDialog.invalidLockTime'));
        return;
      }

      if (date.getTime() <= Date.now()) {
        setError(t('user.statusDialog.lockTimeMustBeFuture'));
        return;
      }

      setError(undefined);
      onSubmit(trimmedReason, date.toISOString());
      return;
    }

    setError(undefined);
    onSubmit(trimmedReason);
  }

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[60] grid place-items-center bg-[color-mix(in_srgb,var(--bg-app)_78%,transparent)] px-4 py-6 backdrop-blur-md">
        <section
          aria-modal="true"
          className="theme-card grid max-h-[calc(100vh-3rem)] w-full max-w-md grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-lg"
          role="dialog"
        >
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-soft)] px-6 py-5">
            <div>
              <h2 className="text-xl font-semibold">
                {t(actionMeta.titleKey)}
              </h2>
              <p className="mt-1 text-sm theme-text-muted">{subject}</p>
            </div>
            <button
              aria-label={t('common.actions.close')}
              className={iconButtonClass}
              type="button"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid min-h-0 gap-4 overflow-y-auto px-6 py-5">
            {action === 'lock' ? (
              <>
                <p className="text-sm leading-6 theme-text-muted">
                  {t('user.statusDialog.lockHint')}
                </p>

                <label className="grid gap-2 text-sm font-medium theme-text-muted">
                  <span>{t('user.statusDialog.lockExpiration')}</span>
                  <input
                    type="datetime-local"
                    value={datetime}
                    onChange={(event) => setDatetime(event.target.value)}
                    className={`${filterInputClass} w-full`}
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium theme-text-muted">
                  <span>{t('user.statusDialog.seconds')}</span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    step={1}
                    value={second}
                    onChange={(event) => {
                      const value = Math.max(
                        0,
                        Math.min(59, Number(event.target.value || 0)),
                      );
                      setSecond(String(value).padStart(2, '0'));
                    }}
                    className={`${filterInputClass} w-28`}
                  />
                </label>
              </>
            ) : null}

            <label className="grid gap-2 text-sm font-medium theme-text-muted">
              <span>{t('user.statusDialog.reason')}</span>
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={500}
                rows={4}
                className="theme-input min-h-24 resize-none rounded-lg px-3 py-2 text-sm outline-none transition placeholder:text-[var(--text-muted)]"
                placeholder={t('user.statusDialog.reasonPlaceholder', {
                  verb: t(actionMeta.verbKey),
                })}
              />
            </label>

            {error ? <p className="text-sm text-rose-500">{error}</p> : null}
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
              className={primaryButtonClass}
              disabled={pending}
              type="button"
              onClick={submit}
            >
              {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                actionMeta.icon
              )}
              {t(actionMeta.confirmKey)}
            </button>
          </div>
        </section>
      </div>
    </ModalPortal>
  );
}
