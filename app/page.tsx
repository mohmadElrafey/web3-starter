'use client';

import { useAccount } from 'wagmi';
import { ConnectWallet } from '@/components/ConnectWallet';
import { NativeBalance } from '@/components/NativeBalance';
import { TokenBalance } from '@/components/TokenBalance';
import { SendTransaction } from '@/components/SendTransaction';

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <main>
      <header>
        <h1>Web3 Starter</h1>
        <p className="muted">
          Next.js · wagmi v2 · viem v2 — four skills that separate a Web3
          frontend from a normal one.
        </p>
      </header>

      <ConnectWallet />

      {isConnected && (
        <>
          <NativeBalance />
          <TokenBalance />
          <SendTransaction />
        </>
      )}

      {!isConnected && (
        <section className="card">
          <h2>What you are about to learn</h2>
          <div className="row">
            <span>1. Transaction states</span>
            <span className="mono">SendTransaction.tsx</span>
          </div>
          <div className="row">
            <span>2. BigInt &amp; decimals</span>
            <span className="mono">lib/format.ts</span>
          </div>
          <div className="row">
            <span>3. Multi-chain</span>
            <span className="mono">ConnectWallet.tsx</span>
          </div>
          <div className="row">
            <span>4. RPC failure &amp; batching</span>
            <span className="mono">TokenBalance.tsx</span>
          </div>
        </section>
      )}
    </main>
  );
}
