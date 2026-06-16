'use client';

import { useI18n } from '@/i18n';
import { GitBranch, Globe } from 'lucide-react';
import type { Provider } from '../_types/auth';

function SocialButton({
  onClick,
  pending,
  provider,
}: {
  onClick: () => void;
  pending?: boolean;
  provider: Provider;
}) {
  const { t } = useI18n();
  const label =
    provider === 'google'
      ? t('login.buttons.continueGoogle')
      : t('login.buttons.continueGithub');
  const ProviderIcon = provider === 'google' ? Globe : GitBranch;

  return (
    <button
      className="inline-flex w-full items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white/88 transition duration-200 hover:enabled:border-white/18 hover:enabled:bg-white/[0.08] hover:enabled:text-white disabled:cursor-not-allowed disabled:opacity-60"
      disabled={pending}
      onClick={onClick}
      type="button"
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/88">
        <ProviderIcon className="h-4 w-4" />
      </span>
      {pending ? t('login.buttons.redirecting') : label}
    </button>
  );
}

export function SocialLoginGroup({
  isPending,
  onSignIn,
}: {
  isPending: (provider: Provider) => boolean;
  onSignIn: (provider: Provider) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <SocialButton
        onClick={() => onSignIn('google')}
        pending={isPending('google')}
        provider="google"
      />
      <SocialButton
        onClick={() => onSignIn('github')}
        pending={isPending('github')}
        provider="github"
      />
    </div>
  );
}
