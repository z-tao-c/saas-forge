'use client';

import { KeyRound, LogIn, Mail, Phone, UserPlus } from 'lucide-react';
import { useI18n } from '@/i18n';
import type { AuthMethod, Mode } from '../_types/auth';
import { ModeButton } from './ModeButton';

export function ModeSwitcher({
  activeMode,
  forgotMethod,
  onForgotMethodChange,
  onModeChange,
  onSignInMethodChange,
  signInMethod,
  type,
}: {
  activeMode?: Mode | 'reset';
  forgotMethod?: AuthMethod;
  onForgotMethodChange?: (method: AuthMethod) => void;
  onModeChange?: (mode: Mode) => void;
  onSignInMethodChange?: (method: AuthMethod) => void;
  signInMethod?: AuthMethod;
  type: 'primary' | 'sign-in-method' | 'forgot-method';
}) {
  const { t } = useI18n();

  if (type === 'sign-in-method') {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <ModeButton
          active={signInMethod === 'email'}
          icon={<Mail className="h-4 w-4" />}
          label={t('login.mode.emailPassword')}
          onClick={() => onSignInMethodChange?.('email')}
        />
        <ModeButton
          active={signInMethod === 'phone'}
          icon={<Phone className="h-4 w-4" />}
          label={t('login.mode.phoneOtp')}
          onClick={() => onSignInMethodChange?.('phone')}
        />
      </div>
    );
  }

  if (type === 'forgot-method') {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <ModeButton
          active={forgotMethod === 'email'}
          icon={<Mail className="h-4 w-4" />}
          label={t('login.copy.resetEmail')}
          onClick={() => onForgotMethodChange?.('email')}
        />
        <ModeButton
          active={forgotMethod === 'phone'}
          icon={<Phone className="h-4 w-4" />}
          label={t('login.copy.resetPhone')}
          onClick={() => onForgotMethodChange?.('phone')}
        />
      </div>
    );
  }

  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-3">
      <ModeButton
        active={activeMode === 'sign-in'}
        icon={<LogIn className="h-4 w-4" />}
        label={t('login.mode.signIn')}
        onClick={() => onModeChange?.('sign-in')}
      />
      <ModeButton
        active={activeMode === 'sign-up'}
        icon={<UserPlus className="h-4 w-4" />}
        label={t('login.mode.signUp')}
        onClick={() => onModeChange?.('sign-up')}
      />
      <ModeButton
        active={activeMode === 'forgot'}
        icon={<KeyRound className="h-4 w-4" />}
        label={t('login.mode.forgot')}
        onClick={() => onModeChange?.('forgot')}
      />
    </div>
  );
}
