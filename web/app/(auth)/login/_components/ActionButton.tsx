'use client';

import { useI18n } from '@/i18n';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function ActionButton({
  children,
  icon,
  onClick,
  pending,
  type = 'button',
  variant = 'primary',
}: {
  children: ReactNode;
  icon?: ReactNode;
  onClick?: () => void;
  pending?: boolean;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary';
}) {
  const { t } = useI18n();

  return (
    <button
      className={clsx(
        'inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        variant === 'primary'
          ? 'bg-[linear-gradient(90deg,rgba(139,92,246,1)_0%,rgba(99,102,241,1)_45%,rgba(14,165,233,1)_100%)] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_18px_50px_-18px_rgba(59,130,246,0.8)] hover:enabled:scale-[1.01] hover:enabled:brightness-110 hover:enabled:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_24px_65px_-18px_rgba(79,70,229,0.95)]'
          : 'border border-white/10 bg-white/[0.04] text-white/88 hover:enabled:border-white/18 hover:enabled:bg-white/[0.08]',
      )}
      disabled={pending}
      onClick={onClick}
      type={type}
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {t('common.actions.pleaseWait')}
        </>
      ) : (
        <>
          {icon ? <span className="inline-flex">{icon}</span> : null}
          {children}
        </>
      )}
    </button>
  );
}
