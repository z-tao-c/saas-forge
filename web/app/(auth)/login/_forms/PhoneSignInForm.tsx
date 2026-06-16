'use client';

import { useI18n } from '@/i18n';
import { ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton } from '../_components';
import { AUTH_ACTIONS } from '../_constants/actions';
import { useAuthActions } from '../_hooks/useAuthActions';
import type { PhoneSignInValues } from '../_types/auth';
import { setField } from '../_utils/form-state';
import { PhoneOtpFields } from './SharedAuthFields';

export function PhoneSignInForm() {
  const { t } = useI18n();
  const { isPending, sendPhoneOtp, verifyPhoneOtp } = useAuthActions();
  const [otpSent, setOtpSent] = useState(false);
  const [values, setValues] = useState<PhoneSignInValues>({
    phoneNumber: '',
    code: '',
  });

  async function handleSendOtp() {
    const sent = await sendPhoneOtp(values.phoneNumber);
    if (sent) {
      setOtpSent(true);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await verifyPhoneOtp(values);
  }

  return (
    <form className="grid gap-3.5" onSubmit={handleSubmit}>
      <PhoneOtpFields
        onOtpChange={(value) => setField(setValues, 'code', value)}
        onPhoneNumberChange={(value) =>
          setField(setValues, 'phoneNumber', value)
        }
        onSendOtp={handleSendOtp}
        otpSent={otpSent}
        otpValue={values.code}
        phoneNumber={values.phoneNumber}
        resendLabel={t('login.buttons.resendCode')}
        sendLabel={t('login.buttons.sendCode')}
        sendPending={isPending(AUTH_ACTIONS.phoneSendOtp)}
      />
      <ActionButton
        icon={<ShieldCheck className="h-4 w-4" />}
        pending={isPending(AUTH_ACTIONS.phoneVerify)}
        type="submit"
      >
        {t('login.buttons.verifySignIn')}
      </ActionButton>
    </form>
  );
}
