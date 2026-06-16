import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { AppProviders } from './providers';
import { ThemeScript } from './_theme/theme-script';
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_KEY,
  isLocale,
} from '../i18n/config';
import { getMessages } from '../i18n/messages';

export const metadata: Metadata = {
  title: 'SaaS Forge Admin',
  description: 'SaaS Forge admin panel',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_KEY)?.value;
  const initialLocale = isLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;
  const messages = getMessages(initialLocale);

  return (
    <html lang={initialLocale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="app-root antialiased">
        <AppProviders initialLocale={initialLocale} messages={messages}>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
