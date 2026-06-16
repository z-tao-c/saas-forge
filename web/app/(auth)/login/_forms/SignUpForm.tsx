'use client';

import { useI18n } from '@/i18n';
import { Send, ShieldCheck, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton, Field, HintPanel } from '../_components';
import { AUTH_ACTIONS } from '../_constants/actions';
import type { EmailSignUpValues } from '../_types/auth';
import { setField } from '../_utils/form-state';
import { useAuthActions } from '../_hooks/useAuthActions';
import { InlineFormMessage } from './SharedAuthFields';

export function SignUpForm() {
  const { t } = useI18n();
  const {
    isPending,
    resendSignUpEmailOtp,
    signUpWithEmail,
    verifySignUpEmailOtp,
  } = useAuthActions();
  const [values, setValues] = useState<EmailSignUpValues>({
    name: '',
    email: '',
    password: '',
  });
  const [pendingEmail, setPendingEmail] = useState('');
  const [otp, setOtp] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pendingEmail) {
      await verifySignUpEmailOtp(pendingEmail, otp);
      return;
    }

    const success = await signUpWithEmail(values);

    if (success) {
      setPendingEmail(values.email);
    }
  }

  if (pendingEmail) {
    return (
      <form className="grid gap-3" onSubmit={handleSubmit}>
        <HintPanel title={t('login.copy.verifyEmailTitle')}>
          {t('login.copy.verifyEmailDescription', { email: pendingEmail })}
        </HintPanel>
        <Field
          autoComplete="one-time-code"
          label={t('login.fields.otp')}
          onChange={setOtp}
          placeholder={t('login.fields.otpPlaceholder')}
          value={otp}
        />
        <ActionButton
          icon={<ShieldCheck className="h-4 w-4" />}
          pending={isPending(AUTH_ACTIONS.emailVerifyOtp)}
          type="submit"
        >
          {t('login.buttons.verifyEmail')}
        </ActionButton>
        <ActionButton
          icon={<Send className="h-4 w-4" />}
          onClick={() => {
            void resendSignUpEmailOtp(pendingEmail);
          }}
          pending={isPending(AUTH_ACTIONS.emailVerification)}
          variant="secondary"
        >
          {t('login.buttons.resendCode')}
        </ActionButton>
        <InlineFormMessage>
          {t('login.notice.verificationCodeSent')}
        </InlineFormMessage>
      </form>
    );
  }

  return (
    <form className="grid gap-3" onSubmit={handleSubmit}>
      <Field
        autoComplete="name"
        label={t('login.fields.name')}
        onChange={(value) => setField(setValues, 'name', value)}
        placeholder={t('login.fields.namePlaceholder')}
        value={values.name}
      />
      <Field
        autoComplete="email"
        label={t('login.fields.email')}
        onChange={(value) => setField(setValues, 'email', value)}
        placeholder={t('login.fields.emailPlaceholder')}
        type="email"
        value={values.email}
      />
      <Field
        autoComplete="new-password"
        hint={t('login.fields.passwordHint')}
        label={t('login.fields.password')}
        onChange={(value) => setField(setValues, 'password', value)}
        placeholder={t('login.fields.createPasswordPlaceholder')}
        type="password"
        value={values.password}
      />
      <ActionButton
        icon={<UserPlus className="h-4 w-4" />}
        pending={isPending(AUTH_ACTIONS.emailSignUp)}
        type="submit"
      >
        {t('login.buttons.createAccount')}
      </ActionButton>
      <HintPanel title={t('login.copy.onboarding')}>
        {t('login.copy.onboardingDescription')}
      </HintPanel>
    </form>
  );
}
