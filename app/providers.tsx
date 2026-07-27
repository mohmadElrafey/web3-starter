'use client';

import { useState, type ReactNode } from 'react';
import { WagmiProvider, type State } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from '@/lib/wagmi';

/**
 * wagmi is built on TanStack Query — every read hook is a query, every write
 * hook is a mutation. If you already know TanStack Query, you already know
 * 70% of wagmi's API surface.
 *
 * `initialState` comes from the cookie the server read in layout.tsx, so the
 * server HTML already knows whether a wallet was connected. Without it, the
 * page flashes "Not connected" for a frame on every reload.
 */
export function Providers({
  children,
  initialState,
}: {
  children: ReactNode;
  initialState?: State;
}) {
  // useState so the client is created once per browser session, not on
  // every render.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Chain data changes every block (~12s on Ethereum).
            // Anything shorter is wasted RPC calls.
            staleTime: 12_000,
            retry: 2,
          },
        },
      }),
  );

  return (
    <WagmiProvider config={config} initialState={initialState}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
