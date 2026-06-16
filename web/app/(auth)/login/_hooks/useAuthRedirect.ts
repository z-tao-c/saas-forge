'use client';

import { useRouter } from 'next/navigation';
import { assignAuthRedirect, toAbsoluteUrl } from '../_utils/auth-url';

export function useAuthRedirect(redirectTo: string, pathname: string) {
  const router = useRouter();

  function navigateTo(target?: string | null) {
    assignAuthRedirect(target ?? toAbsoluteUrl(redirectTo));
  }

  function clearResetToken() {
    router.replace(pathname);
  }

  return {
    clearResetToken,
    navigateTo,
    toAbsoluteUrl,
  };
}
