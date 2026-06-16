'use client';

import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import {
  AuthCard,
  AuthShell,
  AuthSidebar,
  ModeSwitcher,
} from './_components';
import {
  EmailSignInForm,
  ForgotEmailForm,
  ForgotPhoneForm,
  PhoneSignInForm,
  ResetPasswordForm,
  SignUpForm,
  SocialLoginActions,
} from './_forms';
import { AuthActionsProvider } from './_hooks/useAuthActions';
import type { ActiveMode, AuthMethod, Mode } from './_types/auth';
import { getErrorMessage } from './_utils/get-error-message';

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}

function LoginPageContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t, has } = useI18n();

  const resetToken = searchParams.get('token');
  const redirectTo = searchParams.get('redirectTo') ?? '/dashboard';

  const [mode, setMode] = useState<Mode>('sign-in');
  const [signInMethod, setSignInMethod] = useState<AuthMethod>('email');
  const [forgotMethod, setForgotMethod] = useState<AuthMethod>('email');

  useEffect(() => {
    const errorCode = searchParams.get('error');
    if (!errorCode) {
      return;
    }

    notice.error(
      getErrorMessage(
        {
          code: errorCode,
          lockedUntil: searchParams.get('lockedUntil') ?? undefined,
          message: searchParams.get('error_description') ?? undefined,
        },
        t('login.notice.emailSignInError'),
        { t, has },
      ),
    );

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete('error');
    nextParams.delete('error_description');
    nextParams.delete('lockedUntil');

    const query = nextParams.toString();
    window.history.replaceState(
      null,
      '',
      query ? `${pathname}?${query}` : pathname,
    );
  }, [has, pathname, searchParams, t]);

  const activeMode: ActiveMode = resetToken ? 'reset' : mode;
  const modeTitle =
    activeMode === 'sign-up'
      ? t('login.title.signUp')
      : activeMode === 'forgot'
        ? t('login.title.forgot')
        : activeMode === 'reset'
          ? t('login.title.reset')
          : signInMethod === 'phone'
            ? t('login.title.phoneSignIn')
            : t('login.title.signIn');
  const modeDescription =
    activeMode === 'sign-up'
      ? t('login.description.signUp')
      : activeMode === 'forgot'
        ? t('login.description.forgot')
        : activeMode === 'reset'
          ? t('login.description.reset')
          : signInMethod === 'phone'
            ? t('login.description.phoneSignIn')
            : t('login.description.signIn');

  return (
    <AuthActionsProvider
      pathname={pathname}
      redirectTo={redirectTo}
      resetToken={resetToken}
    >
      <AuthShell
        sidebar={<AuthSidebar />}
        card={
          <AuthCard
            description={modeDescription}
            eyebrow={t('login.side.desk')}
            title={modeTitle}
            workspaceLabel={t('common.app.workspace')}
          >
            <ModeSwitcher
              activeMode={activeMode}
              onModeChange={setMode}
              type="primary"
            />

            <div className="mt-5 flex-1">
              {activeMode === 'sign-in' ? (
                <div className="grid gap-3.5">
                  <ModeSwitcher
                    onSignInMethodChange={setSignInMethod}
                    signInMethod={signInMethod}
                    type="sign-in-method"
                  />

                  {signInMethod === 'email' ? (
                    <EmailSignInForm />
                  ) : (
                    <PhoneSignInForm />
                  )}

                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 py-0">
                    <div className="h-px bg-white/10" />
                    <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/34">
                      {t('login.copy.orContinue')}
                    </div>
                    <div className="h-px bg-white/10" />
                  </div>

                  <SocialLoginActions />
                </div>
              ) : null}

              {activeMode === 'sign-up' ? <SignUpForm /> : null}

              {activeMode === 'forgot' ? (
                <div className="grid gap-3.5">
                  <ModeSwitcher
                    forgotMethod={forgotMethod}
                    onForgotMethodChange={setForgotMethod}
                    type="forgot-method"
                  />

                  {forgotMethod === 'email' ? (
                    <ForgotEmailForm />
                  ) : (
                    <ForgotPhoneForm
                      onComplete={({ mode, signInMethod }) => {
                        setMode(mode);
                        setSignInMethod(signInMethod);
                      }}
                    />
                  )}
                </div>
              ) : null}

              {activeMode === 'reset' ? (
                <ResetPasswordForm onComplete={setMode} />
              ) : null}
            </div>
          </AuthCard>
        }
      />
    </AuthActionsProvider>
  );
}
