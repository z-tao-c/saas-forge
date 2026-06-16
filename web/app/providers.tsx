'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NextIntlClientProvider } from 'next-intl';
import { ThemeProvider } from './_theme/theme-provider';
import type { Locale } from '../i18n/config';
import type { IntlMessages } from '../i18n/messages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
    },
  },
});

export function AppProviders({
  children,
  initialLocale,
  messages,
}: {
  children: React.ReactNode;
  initialLocale: Locale;
  messages: IntlMessages;
}) {
  return (
    <NextIntlClientProvider locale={initialLocale} messages={messages} timeZone='UTC'>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
