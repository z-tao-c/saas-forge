'use client';

import { useI18n } from '@/i18n';
import { PhoneNumberInput } from '@/components/ui';
import { Send } from 'lucide-react';
import type { ReactNode } from 'react';
import { ActionButton, Field } from '../_components';

function hasContent(children: ReactNode) {
  return children !== null && children !== undefined && children !== '';
}

export function InlineFormMessage({ children }: { children?: ReactNode }) {
  return (
    <p aria-live="polite" className="min-h-5 text-xs leading-5 text-rose-300">
      {hasContent(children) ? children : '\u00a0'}
    </p>
  );
}

export function RememberMeField({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/72">
      <input
        checked={checked}
        className="h-4 w-4 accent-violet-500"
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      {label}
    </label>
  );
}

export function PhoneOtpFields({
  otpSent,
  otpValue,
  phoneNumber,
  resendLabel,
  sendLabel,
  sendPending,
  onOtpChange,
  onPhoneNumberChange,
  onSendOtp,
}: {
  otpSent: boolean;
  otpValue: string;
  phoneNumber: string;
  resendLabel: string;
  sendLabel: string;
  sendPending?: boolean;
  onOtpChange: (value: string) => void;
  onPhoneNumberChange: (value: string) => void;
  onSendOtp: () => void;
}) {
  const { t } = useI18n();

  return (
    <>
      <PhoneNumberInput
        autoComplete="tel"
        defaultCountry="CN"
        hint={t('login.fields.e164')}
        label={t('login.fields.phone')}
        onChange={onPhoneNumberChange}
        placeholder={getLocalPhonePlaceholder(t('login.fields.phonePlaceholder'))}
        value={phoneNumber}
      />
      <div className="grid gap-3.5 sm:grid-cols-[1fr_190px]">
        <Field
          autoComplete="one-time-code"
          label={t('login.fields.otp')}
          onChange={onOtpChange}
          placeholder={t('login.fields.otpPlaceholder')}
          value={otpValue}
        />
        <div className="flex items-end">
          <ActionButton
            icon={<Send className="h-4 w-4" />}
            onClick={onSendOtp}
            pending={sendPending ?? false}
            variant="secondary"
          >
            {otpSent ? resendLabel : sendLabel}
          </ActionButton>
        </div>
      </div>
    </>
  );
}

function getLocalPhonePlaceholder(placeholder: string) {
  return placeholder.replace(/^\+\d{1,4}/, '') || placeholder;
}
