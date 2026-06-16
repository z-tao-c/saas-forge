'use client';

import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  ChartNoAxesColumnIncreasing,
  CircleDollarSign,
  Clock3,
  Gauge,
  Sparkles,
  TicketCheck,
  UsersRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n';

export default function DashboardContent() {
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(true);
  const stats = [
    {
      icon: UsersRound,
      label: t('dashboard.activeUsers'),
      value: '1,248',
      meta: t('dashboard.activeUsersMeta'),
    },
    {
      icon: CircleDollarSign,
      label: t('dashboard.mrr'),
      value: '$18.4K',
      meta: t('dashboard.mrrMeta'),
    },
    {
      icon: TicketCheck,
      label: t('dashboard.openTickets'),
      value: '14',
      meta: t('dashboard.openTicketsMeta'),
    },
  ];
  const activities = [
    {
      title: t('dashboard.activityApproved'),
      meta: t('dashboard.activityApprovedMeta'),
    },
    {
      title: t('dashboard.activityBilling'),
      meta: t('dashboard.activityBillingMeta'),
    },
    {
      title: t('dashboard.activityAudit'),
      meta: t('dashboard.activityAuditMeta'),
    },
  ];

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <section className="grid gap-4">
        <div className="h-32 animate-pulse rounded-2xl bg-[var(--bg-surface)] shadow-[var(--shadow-card)]" />
        <div className="h-32 animate-pulse rounded-2xl bg-[var(--bg-surface)] shadow-[var(--shadow-card)]" />
      </section>
    );
  }

  return (
    <section className="grid gap-4">
      <div className="theme-card grid gap-4 rounded-2xl p-6">
        <div className="grid gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]">
            {t('dashboard.overview')}
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            {t('dashboard.title')}
          </h2>
          <p className="max-w-[62ch] text-sm leading-7 text-[var(--text-secondary)]">
            {t('dashboard.description')}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 max-[960px]:grid-cols-1">
          {stats.map((stat) => {
            const StatIcon = stat.icon;

            return (
              <article
                key={stat.label}
                className="theme-card-hover grid gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    {stat.label}
                  </p>
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--color-primary)]">
                    <StatIcon className="h-4 w-4" />
                  </span>
                </div>
                <p className="text-2xl font-semibold text-[var(--text-primary)]">
                  {stat.value}
                </p>
                <p className="flex items-center gap-2 text-sm leading-6 text-[var(--text-secondary)]">
                  <ArrowUpRight className="h-4 w-4 text-[var(--color-primary)]" />
                  {stat.meta}
                </p>
              </article>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)] gap-4 max-[960px]:grid-cols-1">
        <article className="theme-card grid gap-4 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                {t('dashboard.operationalSummary')}
              </h3>
              <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
                {t('dashboard.operationalSummaryDescription')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
              <Activity className="h-3.5 w-3.5" />
              {t('dashboard.live')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4 max-[960px]:grid-cols-1">
            <article className="grid gap-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {t('dashboard.conversion')}
                </p>
                <ChartNoAxesColumnIncreasing className="h-4 w-4 text-[var(--color-primary)]" />
              </div>
              <p className="text-2xl font-semibold text-[var(--text-primary)]">
                6.8%
              </p>
              <p className="text-sm leading-6 text-[var(--text-secondary)]">
                {t('dashboard.conversionMeta')}
              </p>
            </article>
            <article className="grid gap-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {t('dashboard.trials')}
                </p>
                <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
              </div>
              <p className="text-2xl font-semibold text-[var(--text-primary)]">
                93
              </p>
              <p className="text-sm leading-6 text-[var(--text-secondary)]">
                {t('dashboard.trialsMeta')}
              </p>
            </article>
            <article className="grid gap-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {t('dashboard.churnRisk')}
                </p>
                <Gauge className="h-4 w-4 text-amber-300" />
              </div>
              <p className="text-2xl font-semibold text-[var(--text-primary)]">
                4
              </p>
              <p className="text-sm leading-6 text-[var(--text-secondary)]">
                {t('dashboard.churnRiskMeta')}
              </p>
            </article>
          </div>
        </article>

        <aside className="theme-card grid gap-4 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                {t('dashboard.recentActivity')}
              </h3>
              <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
                {t('dashboard.recentActivityDescription')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
              <Clock3 className="h-3.5 w-3.5" />
              {t('dashboard.updated')}
            </span>
          </div>
          <div className="grid gap-3">
            {activities.map((activity) => (
              <div
                key={activity.title}
                className="grid grid-cols-[auto_1fr] gap-3 border-b border-dashed border-[var(--border-soft)] pb-3 last:border-b-0 last:pb-0"
              >
                <span className="mt-0.5 grid h-8 w-8 place-items-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  <BadgeCheck className="h-4 w-4" />
                </span>
                <div className="grid gap-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {activity.title}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {activity.meta}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
