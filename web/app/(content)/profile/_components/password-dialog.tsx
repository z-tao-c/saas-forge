'use client';

import { ModalPortal } from '@/components/ui';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { authClient } from '@/lib/auth/auth-client';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { getErrorMessage } from '../../../(auth)/login/_utils/get-error-message';

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export function PasswordDialog({
  hasPassword,
  onClose,
  onRefresh,
}: {
  hasPassword: boolean;
  onClose: () => void;
  onRefresh: (() => Promise<void>) | undefined;
}) {
  const { t, has } = useI18n();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const title = hasPassword
    ? t('profilePage.passwordDialog.changeTitle')
    : t('profilePage.passwordDialog.setTitle');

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

    if (hasPassword && !currentPassword) {
      notice.error(t('profilePage.passwordDialog.currentPasswordRequired'));
      return;
    }

    if (!newPassword) {
      notice.error(t('profilePage.passwordDialog.newPasswordRequired'));
      return;
    }

    if (
      newPassword.length < MIN_PASSWORD_LENGTH ||
      newPassword.length > MAX_PASSWORD_LENGTH
    ) {
      notice.error(t('profilePage.passwordDialog.passwordLength'));
      return;
    }

    if (newPassword !== confirmPassword) {
      notice.error(t('profilePage.passwordDialog.passwordMismatch'));
      return;
    }

    setSubmitting(true);
    const result = hasPassword
      ? await authClient.changePassword({
          currentPassword,
          newPassword,
          revokeOtherSessions,
        })
      : await setAccountPassword(newPassword);
    setSubmitting(false);

    if (result.error) {
      notice.error(
        getErrorMessage(result.error, t('profilePage.passwordDialog.failed'), {
          t,
          has,
        }),
      );
      return;
    }

    notice.success(t('profilePage.passwordDialog.updated'));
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
                {title}
              </h2>
              <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
                {t('profilePage.passwordDialog.description')}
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

          {hasPassword ? (
            <PasswordField
              autoComplete="current-password"
              disabled={submitting}
              label={t('profilePage.passwordDialog.currentPassword')}
              onChange={setCurrentPassword}
              placeholder={t(
                'profilePage.passwordDialog.currentPasswordPlaceholder',
              )}
              value={currentPassword}
            />
          ) : null}

          <PasswordField
            autoComplete="new-password"
            disabled={submitting}
            hint={t('profilePage.passwordDialog.passwordHint')}
            label={t('profilePage.passwordDialog.newPassword')}
            onChange={setNewPassword}
            placeholder={t('profilePage.passwordDialog.newPasswordPlaceholder')}
            value={newPassword}
          />

          <PasswordField
            autoComplete="new-password"
            disabled={submitting}
            label={t('profilePage.passwordDialog.confirmPassword')}
            onChange={setConfirmPassword}
            placeholder={t(
              'profilePage.passwordDialog.confirmPasswordPlaceholder',
            )}
            value={confirmPassword}
          />

          {hasPassword ? (
            <label className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-secondary)]">
              <input
                checked={revokeOtherSessions}
                className="h-4 w-4 accent-[var(--accent)]"
                disabled={submitting}
                onChange={(event) =>
                  setRevokeOtherSessions(event.target.checked)
                }
                type="checkbox"
              />
              <span>{t('profilePage.passwordDialog.revokeOtherSessions')}</span>
            </label>
          ) : null}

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
              disabled={submitting || !newPassword || !confirmPassword}
              type="submit"
            >
              {hasPassword ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {t('profilePage.passwordDialog.confirm')}
            </button>
          </div>
        </form>
      </div>
    </ModalPortal>
  );
}

async function setAccountPassword(newPassword: string): Promise<{
  error: unknown | null;
}> {
  try {
    return (await authClient.$fetch('/set-password', {
      body: {
        newPassword,
      },
      method: 'POST',
    })) as {
      error: unknown | null;
    };
  } catch (error) {
    return { error };
  }
}

function PasswordField({
  autoComplete,
  disabled,
  hint,
  label,
  onChange,
  placeholder,
  value,
}: {
  autoComplete: string;
  disabled: boolean;
  hint?: string;
  label: string;
  onChange: (value: string) => void;
  placeholder: string;
  value: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--text-primary)]">
        {label}
      </span>
      <input
        autoComplete={autoComplete}
        className="theme-input h-[46px] w-full rounded-2xl px-4 text-sm outline-none transition duration-200 placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={disabled}
        maxLength={MAX_PASSWORD_LENGTH}
        minLength={MIN_PASSWORD_LENGTH}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type="password"
        value={value}
      />
      {hint ? (
        <span className="mt-1.5 block text-xs leading-5 text-[var(--text-secondary)]">
          {hint}
        </span>
      ) : null}
    </label>
  );
}
