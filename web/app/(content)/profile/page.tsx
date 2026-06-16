'use client';

import { Spin } from '@/components/ui';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import type { ProfileResponseDto } from '@saas-forge/contracts/access/profile';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getUserAccessSnapshot } from '../../../services/access/api';
import { getUserProfile } from '../../../services/user/api';
import { getErrorMessage } from '../../(auth)/login/_utils/get-error-message';
import { useTheme } from '../../_theme/theme-provider';
import { useMenuModePreference } from '../_components/shell-preferences';
import { AccessOverviewCard } from './_components/access-overview-card';
import { AccountSecurityCard } from './_components/account-security-card';
import { PhoneBindingDialog } from './_components/phone-binding-dialog';
import { PreferencesCard } from './_components/preferences-card';
import { ProfileInfoCard } from './_components/profile-info-card';
import { buildProfilePageData } from './_utils';

export default function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <ProfilePageContent />
    </Suspense>
  );
}

function ProfilePageContent() {
  const { t, has } = useI18n();
  const searchParams = useSearchParams();
  const handledAuthErrorRef = useRef<string | null>(null);
  const [profile, setProfile] = useState<ProfileResponseDto>();
  const [accessSnapshot, setAccessSnapshot] =
    useState<UserAccessSnapshotResponseDto>();
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);
  const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { menuMode, setMenuMode } = useMenuModePreference();

  useEffect(() => {
    const authError = searchParams.get('error');
    if (!authError) {
      return;
    }
    if (handledAuthErrorRef.current === authError) {
      return;
    }
    handledAuthErrorRef.current = authError;

    notice.error(
      getErrorMessage(
        { code: authError },
        t('profilePage.accountSecurity.providerLinkFailed'),
        { t, has },
      ),
    );

    const url = new URL(window.location.href);
    url.searchParams.delete('error');
    url.searchParams.delete('error_description');
    window.history.replaceState(
      null,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [has, searchParams, t]);

  const refreshProfile = useCallback(async () => {
    const result = await getUserProfile();
    setProfile(result);
    setProfileError(false);
  }, []);

  useEffect(() => {
    let mounted = true;

    getUserAccessSnapshot()
      .then((result) => {
        if (mounted) {
          setAccessSnapshot(result);
        }
      })
      .catch(() => {
        if (mounted) {
          setAccessSnapshot(undefined);
        }
      });

    getUserProfile()
      .then((result) => {
        if (mounted) {
          setProfile(result);
          setProfileError(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setProfileError(true);
        }
      })
      .finally(() => {
        if (mounted) {
          setProfileLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [refreshProfile]);

  const pageData = useMemo(() => {
    if (!profile) {
      return undefined;
    }

    return buildProfilePageData(profile, accessSnapshot, t);
  }, [accessSnapshot, profile, t]);

  const initials = useMemo(() => {
    const source = pageData?.profile.name || pageData?.profile.email || '?';
    return source.slice(0, 1).toUpperCase();
  }, [pageData]);

  if (profileLoading) {
    return (
      <div className="grid min-h-[420px] place-items-center">
        <Spin spinning tip={t('profilePage.loading')} />
      </div>
    );
  }

  if (profileError || !pageData) {
    return (
      <div className="grid min-h-[420px] place-items-center">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] px-5 py-4 text-sm font-medium text-[var(--text-secondary)] shadow-[var(--shadow-card)]">
          {t('profilePage.loadFailed')}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid min-h-0 w-full max-w-7xl gap-4 overflow-visible pb-2">
      <div className="grid min-h-0 gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <ProfileInfoCard
          data={pageData.profile}
          initials={initials}
          onBindPhone={() => setPhoneDialogOpen(true)}
          onRefresh={refreshProfile}
        />

        <main className="grid min-w-0 gap-4">
          <AccountSecurityCard
            data={pageData.security}
            onRefresh={refreshProfile}
          />

          <div className="grid gap-5 xl:grid-cols-2">
            <PreferencesCard
              menuMode={menuMode}
              theme={theme}
              onMenuModeChange={setMenuMode}
              onThemeChange={setTheme}
            />
            <AccessOverviewCard data={pageData.access} />
          </div>
        </main>
      </div>
      {phoneDialogOpen ? (
        <PhoneBindingDialog
          currentPhoneNumber={pageData.profile.phoneNumber}
          onClose={() => setPhoneDialogOpen(false)}
          onRefresh={refreshProfile}
        />
      ) : null}
    </div>
  );
}
