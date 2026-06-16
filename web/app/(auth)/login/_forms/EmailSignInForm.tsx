'use client';

import { useI18n } from '@/i18n';
import { LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton, Field } from '../_components';
import { AUTH_ACTIONS } from '../_constants/actions';
import { useAuthActions } from '../_hooks/useAuthActions';
import type { EmailSignInValues } from '../_types/auth';
import { setField } from '../_utils/form-state';
import { InlineFormMessage, RememberMeField } from './SharedAuthFields';

export function EmailSignInForm() {
  const { t } = useI18n();
  const { emailSignInError, isPending, signInWithEmail } = useAuthActions();
  const [values, setValues] = useState<EmailSignInValues>({
    email: '',
    password: '',
    rememberMe: true,
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await signInWithEmail(values);
  }

  return (
    <form className="grid gap-3.5" onSubmit={handleSubmit}>
      <Field
        autoComplete="email"
        label={t('login.fields.email')}
        onChange={(value) => setField(setValues, 'email', value)}
        placeholder={t('login.fields.emailPlaceholder')}
        type="email"
        value={values.email}
      />
      <Field
        autoComplete="current-password"
        label={t('login.fields.password')}
        onChange={(value) => setField(setValues, 'password', value)}
        placeholder={t('login.fields.passwordPlaceholder')}
        type="password"
        value={values.password}
      />
      <RememberMeField
        checked={values.rememberMe}
        label={t('login.copy.rememberMe')}
        onChange={(checked) => setField(setValues, 'rememberMe', checked)}
      />
      <InlineFormMessage>{emailSignInError}</InlineFormMessage>
      <ActionButton
        icon={<LogIn className="h-4 w-4" />}
        pending={isPending(AUTH_ACTIONS.emailSignIn)}
        type="submit"
      >
        {t('login.buttons.signInEmail')}
      </ActionButton>
    </form>
  );
}
