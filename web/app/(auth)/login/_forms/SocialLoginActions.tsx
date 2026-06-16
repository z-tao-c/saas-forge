'use client';

import { SocialLoginGroup } from '../_components';
import { AUTH_ACTIONS } from '../_constants/actions';
import type { Provider } from '../_types/auth';
import { useAuthActions } from '../_hooks/useAuthActions';

export function SocialLoginActions() {
  const { isPending, signInWithSocial } = useAuthActions();

  return (
    <SocialLoginGroup
      isPending={(provider: Provider) => isPending(AUTH_ACTIONS.social(provider))}
      onSignIn={(provider) => {
        void signInWithSocial(provider);
      }}
    />
  );
}
