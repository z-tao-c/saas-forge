'use client';

import { ModalPortal } from '@/components/ui';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { authClient } from '@/lib/auth/auth-client';
import { MailCheck, Send, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { getErrorMessage } from '../../../(auth)/login/_utils/get-error-message';

const EMAIL_OTP_COOLDOWN_SECONDS = 60;

export function EmailBindingDialog({
  currentEmail,
  onClose,
  onRefresh,
}: {
  currentEmail: string | undefined;
  onClose: () => void;
  onRefresh: (() => Promise<void>) | undefined;
}) {
  const { t, has } = useI18n();
  const [newEmail, setNewEmail] = useState(currentEmail ?? '');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const title = currentEmail
    ? t('profilePage.emailBinding.changeTitle')
    : t('profilePage.emailBinding.bindTitle');
  const otpCoolingDown = otpCooldown > 0;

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

  useEffect(() => {
    if (!otpCoolingDown) {
      return;
    }

    const timer = window.setTimeout(() => {
      setOtpCooldown((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [otpCoolingDown, otpCooldown]);

  async function handleSendOtp() {
    if (otpCoolingDown) {
      return;
    }

    if (!newEmail) {
      notice.error(t('profilePage.emailBinding.emailRequired'));
      return;
    }

    setSendingOtp(true);
    const result = await authClient.emailOtp.requestEmailChange({
      newEmail,
    });
    setSendingOtp(false);

    if (result.error) {
      notice.error(
        getErrorMessage(
          result.error,
          t('profilePage.emailBinding.sendFailed'),
          {
            t,
            has,
          },
        ),
      );
      return;
    }

    setOtpSent(true);
    setOtpCooldown(EMAIL_OTP_COOLDOWN_SECONDS);
    notice.success(t('profilePage.emailBinding.otpSent'));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!otp) {
      notice.error(t('profilePage.emailBinding.otpRequired'));
      return;
    }

    setVerifying(true);
    const result = await authClient.emailOtp.changeEmail({
      newEmail,
      otp,
    });
    setVerifying(false);

    if (result.error) {
      notice.error(
        getErrorMessage(
          result.error,
          t('profilePage.emailBinding.verifyFailed'),
          {
            t,
            has,
          },
        ),
      );
      return;
    }

    notice.success(t('profilePage.emailBinding.updated'));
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
                {t('profilePage.emailBinding.description')}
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
              {t('user.email')}
            </span>
            <input
              autoComplete="email"
              className="theme-input h-[46px] w-full rounded-2xl px-4 text-sm outline-none transition duration-200 placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={sendingOtp || verifying}
              onChange={(event) => setNewEmail(event.target.value)}
              placeholder={t('profilePage.emailBinding.emailPlaceholder')}
              type="email"
              value={newEmail}
            />
          </label>

          <div className="grid gap-2 sm:grid-cols-[1fr_150px]">
            <label className="block">
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--text-primary)]">
                {t('profilePage.emailBinding.otp')}
              </span>
              <input
                autoComplete="one-time-code"
                className="theme-input h-[46px] w-full rounded-2xl px-4 text-sm outline-none transition duration-200 placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={verifying}
                inputMode="numeric"
                maxLength={8}
                onChange={(event) => setOtp(event.target.value)}
                placeholder={t('profilePage.emailBinding.otpPlaceholder')}
                value={otp}
              />
            </label>
            <div className="flex items-end">
              <button
                className="theme-button-secondary inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60"
                disabled={
                  sendingOtp || verifying || !newEmail || otpCoolingDown
                }
                onClick={handleSendOtp}
                type="button"
              >
                <Send className="h-4 w-4" />
                {otpCoolingDown
                  ? t('profilePage.emailBinding.sendOtpCooldown', {
                      seconds: otpCooldown,
                    })
                  : otpSent
                    ? t('profilePage.emailBinding.resendOtp')
                    : t('profilePage.emailBinding.sendOtp')}
              </button>
            </div>
          </div>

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
              disabled={verifying || !otp || !newEmail}
              type="submit"
            >
              <MailCheck className="h-4 w-4" />
              {t('profilePage.emailBinding.confirm')}
            </button>
          </div>
        </form>
      </div>
    </ModalPortal>
  );
}
