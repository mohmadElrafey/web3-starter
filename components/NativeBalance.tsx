'use client';

import { useAccount, useBalance, useBlockNumber } from 'wagmi';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { formatAmount } from '@/lib/format';

/**
 * Reading the native balance (ETH), plus the pattern for keeping any
 * on-chain read fresh: watch the block number and invalidate.
 *
 * A REST API has no equivalent of this. On a chain, "the data changed"
 * is signalled by a new block, so you refetch per block rather than
 * polling on a timer you invented.
 */
export function NativeBalance() {
  const { address, chain } = useAccount();
  const queryClient = useQueryClient();

  const { data: blockNumber } = useBlockNumber({ watch: true });

  const { data, isLoading, isError, queryKey } = useBalance({
    address,
    // Do not fire the query at all until we have an address.
    query: { enabled: Boolean(address) },
  });

  useEffect(() => {
    if (blockNumber) queryClient.invalidateQueries({ queryKey });
  }, [blockNumber, queryClient, queryKey]);

  if (!address) return null;

  return (
    <section className="card">
      <h2>Native balance</h2>

      <div className="row">
        <span>{data?.symbol ?? 'ETH'}</span>
        <span className="mono">
          {isLoading
            ? 'Loading…'
            : isError
              ? 'RPC error'
              : formatAmount(data?.value, data?.decimals, 6)}
        </span>
      </div>
      <div className="row">
        <span>Raw (wei)</span>
        {/* Look at this number next to the one above. This is what the
            chain actually stores; the line above is presentation only. */}
        <span className="mono">{data ? data.value.toString() : '—'}</span>
      </div>
      <div className="row">
        <span>Block</span>
        <span className="mono">{blockNumber?.toString() ?? '—'}</span>
      </div>

      <p className="hint">
        The block number ticks about every 12s and the balance refetches with
        it. That is the whole “live data” story on Ethereum.
      </p>

      {chain?.testnet && (
        <p className="muted" style={{ marginTop: '0.75rem' }}>
          Need test ETH? →{' '}
          <a
            href="https://sepoliafaucet.com"
            target="_blank"
            rel="noreferrer noopener"
          >
            sepoliafaucet.com
          </a>
        </p>
      )}
    </section>
  );
}
