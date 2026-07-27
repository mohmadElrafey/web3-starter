import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { cookieToInitialState } from 'wagmi';
import { config } from '@/lib/wagmi';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Web3 Starter',
  description: 'Next.js + wagmi + viem learning playground',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // In Next 15 `headers()` is async. We hand the cookie to wagmi so the
  // server-rendered HTML matches what the client will hydrate to.
  const initialState = cookieToInitialState(
    config,
    (await headers()).get('cookie'),
  );

  return (
    <html lang="en">
      <body>
        <Providers initialState={initialState}>{children}</Providers>
      </body>
    </html>
  );
}
