'use client';

import { useAccount, useConnect, useDisconnect, useSwitchChain } from 'wagmi';
import { shortenAddress } from '@/lib/format';

export function ConnectWallet() {
  const { address, isConnected, chain } = useAccount();
  const { connectors, connect, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const { chains, switchChain, isPending: isSwitching } = useSwitchChain();

  if (!isConnected) {
    return (
      <section className="card">
        <h2>Connect</h2>
        <div className="actions">
          {connectors.map((connector) => (
            <button
              key={connector.uid}
              className="primary"
              disabled={isPending}
              onClick={() => connect({ connector })}
            >
              {isPending ? 'Waiting for wallet…' : `Connect ${connector.name}`}
            </button>
          ))}
        </div>

        {/* The user rejecting the connection prompt is a normal outcome,
            not an exception. Never let it surface as a red crash screen. */}
        {error && (
          <div className="status err">
            <strong>Could not connect</strong>
            {error.message}
          </div>
        )}

        {connectors.length === 0 && (
          <p className="muted">
            No injected wallet found. Install MetaMask or Rabby, then reload.
          </p>
        )}
      </section>
    );
  }

  // `chain` is undefined when the wallet is on a network this app does not
  // list in wagmi.ts. That is not an error state — it is the single most
  // common real-world situation, and your UI must handle it explicitly.
  const isUnsupportedChain = chain === undefined;

  return (
    <section className="card">
      <h2>Connect</h2>

      <div className="row">
        <span>Address</span>
        <span className="mono">{shortenAddress(address, 6)}</span>
      </div>
      <div className="row">
        <span>Network</span>
        <span className="mono">
          {isUnsupportedChain ? 'Unsupported network' : chain.name}
        </span>
      </div>

      <div className="actions">
        {chains.map((c) => (
          <button
            key={c.id}
            disabled={isSwitching || c.id === chain?.id}
            onClick={() => switchChain({ chainId: c.id })}
          >
            {c.id === chain?.id ? `✓ ${c.name}` : `Switch to ${c.name}`}
          </button>
        ))}
        <button onClick={() => disconnect()}>Disconnect</button>
      </div>

      {isUnsupportedChain && (
        <div className="status err">
          <strong>Wrong network</strong>
          Switch to one of the supported networks above before reading or
          sending anything.
        </div>
      )}
    </section>
  );
}
