'use client';

import { useI18n } from '@/i18n';
import { KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ActionButton, Field, HintPanel } from '../_components';
import { AUTH_ACTIONS } from '../_constants/actions';
import type { Mode, ResetPasswordValues } from '../_types/auth';
import { setField } from '../_utils/form-state';
import { useAuthActions } from '../_hooks/useAuthActions';

export function ResetPasswordForm({
  onComplete,
}: {
  onComplete: (mode: Mode) => void;
}) {
  const { t } = useI18n();
  const { isPending, resetEmailPassword } = useAuthActions();
  const [values, setValues] = useState<ResetPasswordValues>({
    newPassword: '',
    confirmPassword: '',
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reset = await resetEmailPassword(values);

    if (!reset) {
      return;
    }

    setValues({
      newPassword: '',
      confirmPassword: '',
    });
    onComplete('sign-in');
  }

  return (
    <form className="grid gap-3" onSubmit={handleSubmit}>
      <HintPanel title={t('login.copy.recoveryLink')} tone="info">
        {t('login.copy.recoveryLinkDescription')}
      </HintPanel>
      <Field
        autoComplete="new-password"
        label={t('login.fields.newPassword')}
        onChange={(value) => setField(setValues, 'newPassword', value)}
        placeholder={t('login.fields.newPasswordPlaceholder')}
        type="password"
        value={values.newPassword}
      />
      <Field
        autoComplete="new-password"
        label={t('login.fields.confirmPassword')}
        onChange={(value) => setField(setValues, 'confirmPassword', value)}
        placeholder={t('login.fields.repeatPasswordPlaceholder')}
        type="password"
        value={values.confirmPassword}
      />
      <ActionButton
        icon={<KeyRound className="h-4 w-4" />}
        pending={isPending(AUTH_ACTIONS.emailResetPassword)}
        type="submit"
      >
        {t('login.buttons.saveNewPassword')}
      </ActionButton>
    </form>
  );
}
