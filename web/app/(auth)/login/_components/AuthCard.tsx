import { LanguageSelector } from '@/i18n/language-selector';
import { Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

export function AuthCard({
  children,
  description,
  eyebrow,
  title,
  workspaceLabel,
}: {
  children: ReactNode;
  description: string;
  eyebrow: string;
  title: string;
  workspaceLabel: string;
}) {
  return (
    <div className="relative w-full max-w-[860px] rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,12,28,0.78),rgba(7,9,22,0.68))] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_30px_80px_-32px_rgba(0,0,0,0.95),0_0_80px_-36px_rgba(99,102,241,0.65)] backdrop-blur-2xl sm:p-7 lg:h-[760px] lg:p-7">
      <div className="pointer-events-none absolute inset-0 rounded-[32px] bg-[radial-gradient(circle_at_top_left,rgba(139,92,246,0.12),transparent_26%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.08),transparent_24%)]" />
      <div className="pointer-events-none absolute -inset-px rounded-[32px] bg-[linear-gradient(135deg,rgba(255,255,255,0.12),transparent_20%,transparent_80%,rgba(59,130,246,0.12))] opacity-70" />

      <div className="relative flex h-full flex-col">
        <div className="flex min-h-[144px] flex-col items-start justify-between gap-5 sm:flex-row sm:gap-6">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold uppercase tracking-[0.34em] text-violet-400">
              {eyebrow}
            </p>
            <h2 className="mt-3 max-w-[640px] text-[44px] font-semibold leading-[0.96] text-white xl:text-[50px]">
              {title}
            </h2>
            <p className="mt-2 max-w-[640px] text-[15px] leading-7 text-white/60">
              {description}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end">
            <LanguageSelector tone="auth" />
            <span className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white/84 backdrop-blur-md">
              <Sparkles className="h-4 w-4 text-violet-300" />
              {workspaceLabel}
            </span>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
