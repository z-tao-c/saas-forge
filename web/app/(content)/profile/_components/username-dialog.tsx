'use client';

import { ModalPortal } from '@/components/ui';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { Save, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { updateUsername } from '../../../../services/user/api';
import { getErrorMessage } from '../../../(auth)/login/_utils/get-error-message';
import { dispatchProfileSnapshotUpdated } from '../_events';

export function UsernameDialog({
  currentName,
  onClose,
  onRefresh,
}: {
  currentName: string;
  onClose: () => void;
  onRefresh: (() => Promise<void>) | undefined;
}) {
  const { t, has } = useI18n();
  const [name, setName] = useState(currentName);
  const [saving, setSaving] = useState(false);
  const trimmedName = name.trim();

  useEffect(() => {
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!trimmedName) {
      notice.error(t('profilePage.usernameDialog.nameRequired'));
      return;
    }

    setSaving(true);
    try {
      await updateUsername({
        name: trimmedName,
      });
    } catch (error) {
      notice.error(
        getErrorMessage(error, t('profilePage.usernameDialog.failed'), {
          t,
          has,
        }),
      );
      setSaving(false);
      return;
    }
    setSaving(false);

    notice.success(t('profilePage.usernameDialog.updated'));
    dispatchProfileSnapshotUpdated();
    onClose();
    try {
      await onRefresh?.();
    } catch {
      notice.error(t('profilePage.loadFailed'));
    }
  }

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4 backdrop-blur-sm">
        <form
          className="theme-card grid w-full max-w-md gap-4 rounded-2xl p-5"
          onSubmit={handleSubmit}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {t('profilePage.usernameDialog.title')}
              </h2>
              <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
                {t('profilePage.usernameDialog.description')}
              </p>
            </div>
            <button
              className="theme-button-secondary grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[var(--text-secondary)] transition"
              onClick={onClose}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--text-primary)]">
              {t('user.name')}
            </span>
            <input
              autoComplete="name"
              className="theme-input h-[46px] w-full rounded-2xl px-4 text-sm outline-none transition duration-200 placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
              maxLength={64}
              onChange={(event) => setName(event.target.value)}
              placeholder={t('profilePage.usernameDialog.namePlaceholder')}
              value={name}
            />
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <button
              className="theme-button-secondary inline-flex h-10 min-w-20 items-center justify-center rounded-xl px-4 text-sm font-semibold transition"
              onClick={onClose}
              type="button"
            >
              {t('common.actions.cancel')}
            </button>
            <button
              className="theme-button-primary inline-flex h-10 min-w-28 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving || !trimmedName}
              type="submit"
            >
              <Save className="h-4 w-4" />
              {t('profilePage.usernameDialog.confirm')}
            </button>
          </div>
        </form>
      </div>
    </ModalPortal>
  );
}
