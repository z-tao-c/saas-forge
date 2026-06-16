'use client';

import { SettingsCard } from '@/components/ui';
import { useI18n } from '@/i18n';
import { BarChart3, Clock3, ShieldCheck, UsersRound } from 'lucide-react';
import type { ProfilePageData } from '../_types';
import { AccessMetricCard } from './profile-shared';

export function AccessOverviewCard({
  data,
}: {
  data: ProfilePageData['access'];
}) {
  const { t } = useI18n();

  return (
    <SettingsCard
      density="compact"
      description={t('profilePage.access.description')}
      title={t('profilePage.access.title')}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <AccessMetricCard
          accent="blue"
          description={t('profilePage.access.roleCountDescription')}
          icon={UsersRound}
          label={t('profilePage.access.roleCount')}
          value={String(data.roleCount)}
        />
        <AccessMetricCard
          accent="violet"
          description={t('profilePage.access.highestRankDescription')}
          icon={BarChart3}
          label={t('profilePage.access.highestRank')}
          value={String(data.highestRank)}
        />
        <AccessMetricCard
          accent="green"
          description={t('profilePage.access.permissionCountDescription')}
          icon={ShieldCheck}
          label={t('profilePage.access.permissionCount')}
          value={String(data.permissionCount)}
        />
        <AccessMetricCard
          accent="orange"
          icon={Clock3}
          label={t('profilePage.access.lastLogin')}
          value={data.lastLoginAt}
          valueClassName="text-sm leading-5"
        />
      </div>
    </SettingsCard>
  );
}
