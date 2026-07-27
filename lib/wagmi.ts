// `injected` is imported from 'wagmi' directly, NOT from 'wagmi/connectors'.
// That barrel pulls in every third-party connector — Coinbase, Safe, Base —
// and their transitive deps currently break the Next build. Import the one
// connector you use; add others by their own deep path when you need them.
import { http, createConfig, cookieStorage, createStorage, injected } from 'wagmi';
import { sepolia, mainnet } from 'wagmi/chains';

// The chains this app knows about. Order matters: the first one is the
// default target when nothing else is selected.
//
// Sepolia is Ethereum's public testnet — free ETH, real network behaviour.
// Mainnet is here read-only, so you can see the same hooks work unchanged
// against a chain where mistakes cost money.
export const config = createConfig({
  chains: [sepolia, mainnet],

  // `injected()` covers any wallet that injects itself into the page:
  // MetaMask, Rabby, Coinbase Wallet extension, Brave, ...
  // Add walletConnect() later when you want mobile wallets — it needs a
  // projectId from cloud.reown.com.
  connectors: [injected()],

  // SSR-safe: Next.js renders on the server where `window` does not exist.
  // Without this, wagmi tries to read wallet state during SSR and you get
  // a hydration mismatch.
  ssr: true,
  storage: createStorage({ storage: cookieStorage }),

  transports: {
    // A transport is *how* we talk to the chain. `http()` with no argument
    // falls back to a public RPC — rate-limited, fine for learning.
    [sepolia.id]: http(process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || undefined),
    [mainnet.id]: http(),
  },
});

// Makes wagmi's hooks fully typed against the config above:
// useChainId() returns 11155111 | 1, not just number.
declare module 'wagmi' {
  interface Register {
    config: typeof config;
  }
}
