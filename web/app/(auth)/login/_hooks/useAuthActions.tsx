'use client';

import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { authClient } from '../../../../lib/auth/auth-client';
import { AUTH_ACTIONS } from '../_constants/actions';
import type {
  EmailSignInValues,
  EmailSignUpValues,
  ForgotPhoneValues,
  PhoneSignInValues,
  Provider,
  ResetPasswordValues,
} from '../_types/auth';
import { getErrorMessage } from '../_utils/get-error-message';
import { useAuthRedirect } from './useAuthRedirect';
import { usePendingAction } from './usePendingAction';

type AuthActionsContextValue = {
  emailSignInError: ReactNode | null;
  isPending: (action: string) => boolean;
  signInWithEmail: (values: EmailSignInValues) => Promise<boolean>;
  signUpWithEmail: (values: EmailSignUpValues) => Promise<boolean>;
  resendSignUpEmailOtp: (email: string) => Promise<boolean>;
  verifySignUpEmailOtp: (email: string, otp: string) => Promise<boolean>;
  sendPhoneOtp: (phoneNumber: string) => Promise<boolean>;
  verifyPhoneOtp: (values: PhoneSignInValues) => Promise<boolean>;
  sendEmailResetLink: (email: string) => Promise<boolean>;
  sendPhoneResetOtp: (phoneNumber: string) => Promise<boolean>;
  resetPhonePassword: (values: ForgotPhoneValues) => Promise<boolean>;
  resetEmailPassword: (values: ResetPasswordValues) => Promise<boolean>;
  signInWithSocial: (provider: Provider) => Promise<boolean>;
};

type EmailSignInErrorState =
  | {
      type: 'email-not-verified';
      email: string;
    }
  | {
      type: 'email-sign-in-error';
      error: unknown;
    }
  | {
      type: 'verification-code-error';
      error: unknown;
    }
  | {
      type: 'verification-code-rate-limited';
    }
  | {
      type: 'verification-code-sent';
      email: string;
    }
  | {
      type: 'verification-code-verified';
    };

const AuthActionsContext = createContext<AuthActionsContextValue | null>(null);
const VERIFICATION_CODE_COOLDOWN_SECONDS = 60;
const SUCCESS_REDIRECT_DELAY_MS = 1200;

export function AuthActionsProvider({
  children,
  pathname,
  redirectTo,
  resetToken,
}: {
  children: ReactNode;
  pathname: string;
  redirectTo: string;
  resetToken?: string | null;
}) {
  const { t, has, locale } = useI18n();
  const [emailSignInErrorState, setEmailSignInErrorState] =
    useState<EmailSignInErrorState | null>(null);
  const [verificationCodeCooldown, setVerificationCodeCooldown] = useState(0);
  const [emailVerificationOtp, setEmailVerificationOtp] = useState('');
  const { isPending, runAction } = usePendingAction();
  const { clearResetToken, navigateTo, toAbsoluteUrl } = useAuthRedirect(
    redirectTo,
    pathname,
  );

  useEffect(() => {
    if (verificationCodeCooldown <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setVerificationCodeCooldown((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [verificationCodeCooldown]);

  async function sendVerificationEmailOtp(email: string) {
    return runAction(AUTH_ACTIONS.emailVerification, async () => {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: 'email-verification',
        fetchOptions: {
          headers: {
            'x-locale': locale,
          },
        },
      });

      if (result.error) {
        if (result.error.status === 429) {
          setEmailSignInErrorState({
            type: 'verification-code-rate-limited',
          });
          return false;
        }

        setEmailSignInErrorState({
          type: 'verification-code-error',
          error: result.error,
        });
        return false;
      }

      setEmailSignInErrorState({
        type: 'verification-code-sent',
        email,
      });
      setVerificationCodeCooldown(VERIFICATION_CODE_COOLDOWN_SECONDS);
      return true;
    });
  }

  async function verifyEmailOtp(email: string) {
    return runAction(AUTH_ACTIONS.emailVerifyOtp, async () => {
      const result = await authClient.emailOtp.verifyEmail({
        email,
        otp: emailVerificationOtp,
      });

      if (result.error) {
        setEmailSignInErrorState({
          type: 'verification-code-error',
          error: result.error,
        });
        return false;
      }

      setEmailVerificationOtp('');
      setEmailSignInErrorState({
        type: 'verification-code-verified',
      });
      notice.success(t('login.notice.emailVerified'));
      return true;
    });
  }

  async function signInWithEmail(values: EmailSignInValues) {
    return runAction(AUTH_ACTIONS.emailSignIn, async () => {
      setEmailSignInErrorState(null);

      const result = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
        callbackURL: redirectTo,
      });

      if (result.error) {
        if (result.error.status === 403) {
          setEmailSignInErrorState({
            type: 'email-not-verified',
            email: values.email,
          });
          return false;
        }

        setEmailSignInErrorState({
          type: 'email-sign-in-error',
          error: result.error,
        });
        return false;
      }

      notice.success(t('login.notice.signedIn'));
      navigateTo(result.data?.url);
      return true;
    });
  }

  async function signUpWithEmail(values: EmailSignUpValues) {
    return runAction(AUTH_ACTIONS.emailSignUp, async () => {
      const result = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        callbackURL: toAbsoluteUrl(redirectTo),
        fetchOptions: {
          headers: {
            'x-locale': locale,
          },
        },
      });

      if (result.error) {
        notice.error(
          getErrorMessage(result.error, t('login.notice.signUpError'), {
            t,
            has,
          }),
        );
        return false;
      }

      notice.success(t('login.notice.createdVerifyEmail'));
      return true;
    });
  }

  async function resendSignUpEmailOtp(email: string) {
    return runAction(AUTH_ACTIONS.emailVerification, async () => {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: 'email-verification',
        fetchOptions: {
          headers: {
            'x-locale': locale,
          },
        },
      });

      if (result.error) {
        notice.error(
          getErrorMessage(
            result.error,
            t('login.notice.sendVerificationCodeError'),
            { t, has },
          ),
        );
        return false;
      }

      notice.success(t('login.notice.verificationCodeSent'));
      return true;
    });
  }

  async function verifySignUpEmailOtp(email: string, otp: string) {
    return runAction(AUTH_ACTIONS.emailVerifyOtp, async () => {
      const result = await authClient.emailOtp.verifyEmail({
        email,
        otp,
      });

      if (result.error) {
        notice.error(
          getErrorMessage(result.error, t('login.notice.verifyOtpError'), {
            t,
            has,
          }),
        );
        return false;
      }

      notice.success(t('login.notice.emailVerified'));
      await delay(SUCCESS_REDIRECT_DELAY_MS);
      navigateTo();
      return true;
    });
  }

  async function sendPhoneOtp(phoneNumber: string) {
    return runAction(AUTH_ACTIONS.phoneSendOtp, async () => {
      const result = await authClient.phoneNumber.sendOtp({
        phoneNumber,
      });

      if (result.error) {
        notice.error(
          getErrorMessage(result.error, t('login.notice.sendOtpError'), {
            t,
            has,
          }),
        );
        return false;
      }

      notice.success(t('login.notice.otpSent'));
      return true;
    });
  }

  async function verifyPhoneOtp(values: PhoneSignInValues) {
    return runAction(AUTH_ACTIONS.phoneVerify, async () => {
      const result = await authClient.phoneNumber.verify({
        phoneNumber: values.phoneNumber,
        code: values.code,
      });

      if (result.error) {
        notice.error(
          getErrorMessage(result.error, t('login.notice.verifyOtpError'), {
            t,
            has,
          }),
        );
        return false;
      }

      notice.success(t('login.notice.phoneVerified'));
      navigateTo();
      return true;
    });
  }

  async function sendEmailResetLink(email: string) {
    return runAction(AUTH_ACTIONS.forgotEmail, async () => {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: toAbsoluteUrl(pathname),
        fetchOptions: {
          headers: {
            'x-locale': locale,
          },
        },
      });

      if (result.error) {
        notice.error(
          getErrorMessage(result.error, t('login.notice.sendResetError'), {
            t,
            has,
          }),
        );
        return false;
      }

      notice.success(t('login.notice.resetLinkSent'));
      return true;
    });
  }

  async function sendPhoneResetOtp(phoneNumber: string) {
    return runAction(AUTH_ACTIONS.forgotPhoneSendOtp, async () => {
      const result = await authClient.phoneNumber.requestPasswordReset({
        phoneNumber,
      });

      if (result.error) {
        notice.error(
          getErrorMessage(result.error, t('login.notice.sendResetOtpError'), {
            t,
            has,
          }),
        );
        return false;
      }

      notice.success(t('login.notice.resetOtpSent'));
      return true;
    });
  }

  async function resetPhonePassword(values: ForgotPhoneValues) {
    return runAction(AUTH_ACTIONS.forgotPhoneReset, async () => {
      const result = await authClient.phoneNumber.resetPassword({
        phoneNumber: values.phoneNumber,
        otp: values.otp,
        newPassword: values.newPassword,
      });

      if (result.error) {
        notice.error(
          getErrorMessage(result.error, t('login.notice.resetPhoneError'), {
            t,
            has,
          }),
        );
        return false;
      }

      notice.success(t('login.notice.passwordUpdated'));
      return true;
    });
  }

  async function resetEmailPassword(values: ResetPasswordValues) {
    if (!resetToken) {
      notice.error(t('login.notice.missingToken'));
      return false;
    }

    if (values.newPassword !== values.confirmPassword) {
      notice.error(t('login.notice.passwordMismatch'));
      return false;
    }

    return runAction(AUTH_ACTIONS.emailResetPassword, async () => {
      const result = await authClient.resetPassword({
        token: resetToken,
        newPassword: values.newPassword,
      });

      if (result.error) {
        notice.error(
          getErrorMessage(result.error, t('login.notice.resetError'), {
            t,
            has,
          }),
        );
        return false;
      }

      notice.success(t('login.notice.resetComplete'));
      clearResetToken();
      return true;
    });
  }

  async function signInWithSocial(provider: Provider) {
    return runAction(AUTH_ACTIONS.social(provider), async () => {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: toAbsoluteUrl(redirectTo),
        disableRedirect: true,
      });

      if (result.error) {
        notice.error(
          getErrorMessage(
            result.error,
            t('login.notice.socialError', { provider }),
            { t, has },
          ),
        );
        return false;
      }

      if (result.data?.url) {
        navigateTo(result.data.url);
        return true;
      }

      notice.info(t('login.notice.socialWaiting', { provider }));
      return true;
    });
  }

  const emailSignInError = renderEmailSignInError();

  function renderEmailSignInError(): ReactNode | null {
    if (!emailSignInErrorState) {
      return null;
    }

    if (emailSignInErrorState.type === 'email-not-verified') {
      return (
        <>
          {t('login.notice.emailNotVerified')}{' '}
          {renderEmailVerificationControls(emailSignInErrorState.email)}
        </>
      );
    }

    if (emailSignInErrorState.type === 'verification-code-sent') {
      return renderEmailVerificationControls(emailSignInErrorState.email);
    }

    if (emailSignInErrorState.type === 'verification-code-rate-limited') {
      return t('login.notice.verificationCodeRateLimited');
    }

    if (emailSignInErrorState.type === 'verification-code-error') {
      return getErrorMessage(
        emailSignInErrorState.error,
        t('login.notice.sendVerificationCodeError'),
        { t, has },
      );
    }

    if (emailSignInErrorState.type === 'verification-code-verified') {
      return t('login.notice.emailVerifiedSignInAgain');
    }

    return getErrorMessage(
      emailSignInErrorState.error,
      t('login.notice.emailSignInError'),
      { t, has },
    );
  }

  function renderEmailVerificationControls(email: string) {
    const pending = isPending(AUTH_ACTIONS.emailVerification);
    const verifyPending = isPending(AUTH_ACTIONS.emailVerifyOtp);
    const coolingDown = verificationCodeCooldown > 0;

    return (
      <span className="mt-2 grid gap-2">
        <span className="flex flex-wrap items-center gap-2">
          <button
            className="font-semibold text-cyan-200 underline decoration-cyan-200/40 underline-offset-4 transition hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={pending || coolingDown}
            onClick={() => {
              void sendVerificationEmailOtp(email);
            }}
            type="button"
          >
            {coolingDown
              ? t('login.buttons.verificationCodeCooldown', {
                  seconds: verificationCodeCooldown,
                })
              : pending
                ? t('login.buttons.sendingVerificationCode')
                : t('login.buttons.sendVerificationCode')}
          </button>
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <input
            autoComplete="one-time-code"
            className="h-9 w-32 rounded-md border border-white/15 bg-white/10 px-3 text-sm text-white outline-none transition placeholder:text-white/45 focus:border-cyan-300"
            inputMode="numeric"
            maxLength={8}
            onChange={(event) => setEmailVerificationOtp(event.target.value)}
            placeholder={t('login.fields.otpPlaceholder')}
            value={emailVerificationOtp}
          />
          <button
            className="font-semibold text-cyan-200 underline decoration-cyan-200/40 underline-offset-4 transition hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={verifyPending || !emailVerificationOtp}
            onClick={() => {
              void verifyEmailOtp(email);
            }}
            type="button"
          >
            {verifyPending
              ? t('login.buttons.verifyingEmail')
              : t('login.buttons.verifyEmail')}
          </button>
        </span>
      </span>
    );
  }

  return (
    <AuthActionsContext.Provider
      value={{
        emailSignInError,
        isPending,
        signInWithEmail,
        signUpWithEmail,
        resendSignUpEmailOtp,
        verifySignUpEmailOtp,
        sendPhoneOtp,
        verifyPhoneOtp,
        sendEmailResetLink,
        sendPhoneResetOtp,
        resetPhonePassword,
        resetEmailPassword,
        signInWithSocial,
      }}
    >
      {children}
    </AuthActionsContext.Provider>
  );
}

export function useAuthActions() {
  const context = useContext(AuthActionsContext);

  if (!context) {
    throw new Error('useAuthActions must be used within AuthActionsProvider');
  }

  return context;
}

function delay(milliseconds: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}
