'use client';

import { SettingsCard } from '@/components/ui';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import { authClient } from '@/lib/auth/auth-client';
import { KeyRound, Link2, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { getErrorMessage } from '../../../(auth)/login/_utils/get-error-message';
import type { ProfilePageData } from '../_types';
import { EmailBindingDialog } from './email-binding-dialog';
import { PasswordDialog } from './password-dialog';
import { PhoneBindingDialog } from './phone-binding-dialog';
import { InlineStatus, SettingsRow, StatusAction } from './profile-shared';

export function AccountSecurityCard({
  data,
  onRefresh,
}: {
  data: ProfilePageData['security'];
  onRefresh?: () => Promise<void>;
}) {
  const { t, has } = useI18n();
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);
  const [pendingProviderId, setPendingProviderId] = useState<
    'google' | 'github' | null
  >(null);
  const emailAction = !data.emailBound
    ? t('profilePage.setEmail')
    : data.emailVerified
      ? t('profilePage.changeEmail')
      : t('profilePage.verifyEmail');
  const emailStatus = !data.emailBound
    ? t('profilePage.unset')
    : data.emailVerified
      ? t('profilePage.verified')
      : t('profilePage.unverified');
  const loginCredentialCount =
    Number(data.hasPassword) +
    Number(data.phoneNumber && data.phoneNumberVerified) +
    data.providers.filter((provider) => provider.bound).length;

  async function handleProviderAction(provider: 'google' | 'github') {
    const providerData = data.providers.find((item) => item.id === provider);
    if (!providerData) {
      return;
    }

    if (!providerData.bound) {
      const callbackURL = buildProviderCallbackURL();
      const result = await authClient.linkSocial({
        callbackURL,
        errorCallbackURL: callbackURL,
        provider,
      });

      if (result.error) {
        notice.error(
          getErrorMessage(
            result.error,
            t('profilePage.accountSecurity.providerLinkFailed'),
            { t, has },
          ),
        );
        return;
      }

      if (result.data?.url) {
        window.location.href = result.data.url;
        return;
      }

      notice.success(t('profilePage.accountSecurity.providerLinked'));
      await onRefresh?.();
      return;
    }

    if (loginCredentialCount <= 1) {
      notice.error(t('profilePage.accountSecurity.providerLastCredential'));
      return;
    }

    setPendingProviderId(provider);
    const result = await authClient.unlinkAccount({
      providerId: provider,
    });
    setPendingProviderId(null);

    if (result.error) {
      notice.error(
        getErrorMessage(
          result.error,
          t('profilePage.accountSecurity.providerUnlinkFailed'),
          { t, has },
        ),
      );
      return;
    }

    notice.success(t('profilePage.accountSecurity.providerUnlinked'));
    await onRefresh?.();
  }

  return (
    <SettingsCard
      density="compact"
      description={t('profilePage.accountSecurity.description')}
      title={t('profilePage.accountSecurity.title')}
    >
      <div className="divide-y divide-[var(--border-soft)]">
        <SettingsRow
          description={t('profilePage.accountSecurity.passwordDescription')}
          icon={KeyRound}
          right={
            <StatusAction
              action={
                data.hasPassword
                  ? t('profilePage.changePassword')
                  : t('profilePage.setPassword')
              }
              disabled={!data.emailBound}
              onAction={() => setPasswordDialogOpen(true)}
              status={
                data.hasPassword ? t('profilePage.set') : t('profilePage.unset')
              }
              title={
                !data.emailBound
                  ? t('profilePage.accountSecurity.passwordEmailRequired')
                  : undefined
              }
              verified={data.hasPassword}
            />
          }
          title={t('profilePage.accountSecurity.password')}
        />
        <SettingsRow
          description={data.email}
          icon={Mail}
          right={
            <StatusAction
              action={emailAction}
              onAction={() => setEmailDialogOpen(true)}
              status={emailStatus}
              verified={data.emailBound && data.emailVerified}
            />
          }
          title={t('user.email')}
        />
        <SettingsRow
          description={
            data.phoneNumber ||
            t('profilePage.accountSecurity.phoneDescription')
          }
          icon={Phone}
          right={
            <StatusAction
              action={
                data.phoneNumber
                  ? t('profilePage.changePhone')
                  : t('profilePage.bindPhone')
              }
              status={
                data.phoneNumber
                  ? t('profilePage.bound')
                  : t('profilePage.unbound')
              }
              onAction={() => setPhoneDialogOpen(true)}
              verified={Boolean(data.phoneNumber)}
            />
          }
          title={t('user.phone')}
        />
        <SettingsRow
          description={t('profilePage.accountSecurity.providersDescription')}
          icon={Link2}
          right={
            <div className="grid w-full min-w-[260px] gap-2 sm:w-[360px]">
              {data.providers.map((provider) => (
                <SecurityProviderItem
                  key={provider.id}
                  bound={provider.bound}
                  disabled={
                    pendingProviderId === provider.id ||
                    (provider.bound && loginCredentialCount <= 1)
                  }
                  onAction={() => {
                    void handleProviderAction(provider.id);
                  }}
                  provider={provider.id}
                  providerTitle={provider.name}
                  tooltip={
                    provider.bound && loginCredentialCount <= 1
                      ? t('profilePage.accountSecurity.providerLastCredential')
                      : undefined
                  }
                />
              ))}
            </div>
          }
          title={t('profilePage.accountSecurity.providers')}
        />
      </div>
      {emailDialogOpen ? (
        <EmailBindingDialog
          currentEmail={data.emailBound ? data.email : undefined}
          onClose={() => setEmailDialogOpen(false)}
          onRefresh={onRefresh}
        />
      ) : null}
      {passwordDialogOpen ? (
        <PasswordDialog
          hasPassword={data.hasPassword}
          onClose={() => setPasswordDialogOpen(false)}
          onRefresh={onRefresh}
        />
      ) : null}
      {phoneDialogOpen ? (
        <PhoneBindingDialog
          currentPhoneNumber={data.phoneNumber}
          onClose={() => setPhoneDialogOpen(false)}
          onRefresh={onRefresh}
        />
      ) : null}
    </SettingsCard>
  );
}

function buildProviderCallbackURL() {
  const url = new URL(window.location.href);
  url.searchParams.delete('error');
  url.searchParams.delete('error_description');

  return url.toString();
}

function SecurityProviderItem({
  provider,
  providerTitle,
  bound,
  disabled,
  onAction,
  tooltip,
}: {
  bound: boolean;
  disabled?: boolean;
  onAction: () => void;
  provider: 'google' | 'github';
  providerTitle: string;
  tooltip?: string | undefined;
}) {
  const { t } = useI18n();

  return (
    <div className="flex h-10 items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3">
      <span className="flex min-w-0 items-center gap-2">
        {provider === 'github' ? (
          <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[var(--text-primary)] text-[10px] font-bold text-[var(--bg-elevated)]">
            GH
          </span>
        ) : (
          <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full text-sm font-bold text-[#4285f4]">
            G
          </span>
        )}
        <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
          {providerTitle}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-3">
        <InlineStatus
          label={bound ? t('profilePage.bound') : t('profilePage.unbound')}
          verified={bound}
        />
        <span className="group relative inline-flex">
          <button
            className="inline-flex h-8 min-w-16 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={disabled}
            onClick={onAction}
            type="button"
          >
            {bound ? t('profilePage.unbind') : t('profilePage.bind')}
          </button>
          {tooltip ? (
            <span
              className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 w-max max-w-56 translate-y-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium leading-5 text-[var(--text-primary)] opacity-0 shadow-lg shadow-black/10 transition group-hover:translate-y-0 group-hover:opacity-100"
              role="tooltip"
            >
              {tooltip}
            </span>
          ) : null}
        </span>
      </span>
    </div>
  );
}
