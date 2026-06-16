'use client';

import { useI18n } from '@/i18n';
import { Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton, Field, HintPanel } from '../_components';
import { AUTH_ACTIONS } from '../_constants/actions';
import type { ForgotEmailValues } from '../_types/auth';
import { setField } from '../_utils/form-state';
import { useAuthActions } from '../_hooks/useAuthActions';

export function ForgotEmailForm() {
  const { t } = useI18n();
  const { isPending, sendEmailResetLink } = useAuthActions();
  const [values, setValues] = useState<ForgotEmailValues>({
    email: '',
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendEmailResetLink(values.email);
  }

  return (
    <form className="grid gap-3" onSubmit={handleSubmit}>
      <Field
        autoComplete="email"
        label={t('login.fields.email')}
        onChange={(value) => setField(setValues, 'email', value)}
        placeholder={t('login.fields.emailPlaceholder')}
        type="email"
        value={values.email}
      />
      <HintPanel title={t('login.copy.emailRecovery')}>
        {t('login.copy.emailRecoveryDescription')}
      </HintPanel>
      <ActionButton
        icon={<Send className="h-4 w-4" />}
        pending={isPending(AUTH_ACTIONS.forgotEmail)}
        type="submit"
      >
        {t('login.buttons.sendResetLink')}
      </ActionButton>
    </form>
  );
}
