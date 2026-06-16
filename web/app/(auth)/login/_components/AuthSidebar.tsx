'use client';

import { useI18n } from '@/i18n';
import {
  GitBranch,
  Globe,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export function AuthSidebar() {
  const { t } = useI18n();
  const authCapabilities = [
    { icon: Mail, label: t('login.capabilities.email') },
    { icon: Phone, label: t('login.capabilities.phone') },
    { icon: RefreshCw, label: t('login.capabilities.recovery') },
    { icon: Globe, label: t('login.capabilities.google') },
    { icon: GitBranch, label: t('login.capabilities.github') },
  ];

  return (
    <aside className="relative hidden overflow-hidden lg:flex">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(1,3,10,0.3)_0%,rgba(4,7,18,0.16)_46%,rgba(4,7,18,0)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(168,85,247,0.22),transparent_20%),radial-gradient(circle_at_66%_18%,rgba(59,130,246,0.12),transparent_24%),radial-gradient(circle_at_50%_78%,rgba(99,102,241,0.08),transparent_30%)]" />
      <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-violet-500/14 blur-3xl" />
      <div className="absolute bottom-20 left-32 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="relative z-10 flex w-full flex-col px-16 py-8 xl:px-20 xl:py-10">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(139,92,246,0.96),rgba(59,130,246,0.92))] shadow-[0_18px_40px_-18px_rgba(59,130,246,0.95)]">
            <Sparkles className="h-5 w-5 text-white" />
          </span>
          <div>
            <p className="text-[28px] font-semibold text-white">
              {t('common.app.name')}
            </p>
            <p className="text-[12px] uppercase tracking-[0.34em] text-white/42">
              {t('common.app.controlCenter')}
            </p>
          </div>
        </div>

        <div className="ml-auto mt-16 w-full max-w-[460px] xl:mt-20 xl:max-w-[500px]">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.42em] text-violet-300/88">
              {t('login.side.desk')}
            </p>
            <h1 className="mt-5 text-[72px] font-semibold leading-[0.92] text-white xl:text-[48px]">
              {t('login.side.welcome')}{' '}
              <span className="text-violet-400">
                {t('login.side.back')}
              </span>
            </h1>
            <p className="mt-5 max-w-[420px] text-[18px] leading-8 text-white/64">
              {t('login.side.description')}
            </p>

            <div className="mt-7 flex max-w-[520px] flex-wrap gap-3">
              {authCapabilities.map((item) => {
                const CapabilityIcon = item.icon;

                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-white/78 backdrop-blur-md"
                  >
                    <CapabilityIcon className="h-4 w-4 text-violet-300" />
                    {item.label}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mt-16 hidden max-w-[360px] items-start gap-4 rounded-[28px] border border-white/10 bg-black/25 p-5 backdrop-blur-xl min-[900px]:flex">
            <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(91,33,182,0.9),rgba(37,99,235,0.82))] shadow-[0_16px_35px_-18px_rgba(99,102,241,0.95)]">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xl font-semibold text-white">
                {t('login.side.securityTitle')}
              </p>
              <p className="mt-1 text-sm leading-6 text-white/60">
                {t('login.side.securityDescription')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
