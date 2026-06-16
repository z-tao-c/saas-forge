'use client';

import { useI18n } from '@/i18n';
import { RefreshCw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton, Field } from '../_components';
import { AUTH_ACTIONS } from '../_constants/actions';
import { useAuthActions } from '../_hooks/useAuthActions';
import type { AuthMethod, ForgotPhoneValues, Mode } from '../_types/auth';
import { setField } from '../_utils/form-state';
import { PhoneOtpFields } from './SharedAuthFields';

export function ForgotPhoneForm({
  onComplete,
}: {
  onComplete: (next: { mode: Mode; signInMethod: AuthMethod }) => void;
}) {
  const { t } = useI18n();
  const { isPending, resetPhonePassword, sendPhoneResetOtp } = useAuthActions();
  const [otpSent, setOtpSent] = useState(false);
  const [values, setValues] = useState<ForgotPhoneValues>({
    phoneNumber: '',
    otp: '',
    newPassword: '',
  });

  async function handleSendOtp() {
    const sent = await sendPhoneResetOtp(values.phoneNumber);
    if (sent) {
      setOtpSent(true);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const updated = await resetPhonePassword(values);

    if (!updated) {
      return;
    }

    setValues({
      phoneNumber: '',
      otp: '',
      newPassword: '',
    });
    setOtpSent(false);
    onComplete({
      mode: 'sign-in',
      signInMethod: 'email',
    });
  }

  return (
    <form className="grid gap-3" onSubmit={handleSubmit}>
      <PhoneOtpFields
        onOtpChange={(value) => setField(setValues, 'otp', value)}
        onPhoneNumberChange={(value) =>
          setField(setValues, 'phoneNumber', value)
        }
        onSendOtp={handleSendOtp}
        otpSent={otpSent}
        otpValue={values.otp}
        phoneNumber={values.phoneNumber}
        resendLabel={t('login.buttons.resendOtp')}
        sendLabel={t('login.buttons.sendOtp')}
        sendPending={isPending(AUTH_ACTIONS.forgotPhoneSendOtp)}
      />
      <Field
        autoComplete="new-password"
        label={t('login.fields.newPassword')}
        onChange={(value) => setField(setValues, 'newPassword', value)}
        placeholder={t('login.fields.newPasswordPlaceholder')}
        type="password"
        value={values.newPassword}
      />
      <ActionButton
        icon={<RefreshCw className="h-4 w-4" />}
        pending={isPending(AUTH_ACTIONS.forgotPhoneReset)}
        type="submit"
      >
        {t('login.buttons.resetByPhone')}
      </ActionButton>
    </form>
  );
}
