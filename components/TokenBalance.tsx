'use client';

import { useAccount, useReadContracts } from 'wagmi';
import { erc20Abi, EXAMPLE_TOKEN } from '@/lib/erc20';
import { formatAmount, shortenAddress } from '@/lib/format';

/**
 * Reading an ERC-20 token: symbol, decimals and balance in ONE round trip.
 *
 * `useReadContracts` batches these into a single multicall. Three separate
 * `useReadContract` hooks would be three RPC requests — on a page with ten
 * tokens that is thirty requests and a rate-limit ban.
 *
 * Note we fetch `decimals` rather than assuming 18. USDC is 6. WBTC is 8.
 * Assuming 18 for USDC would show a $1,000 balance as $0.000000000001.
 */
export function TokenBalance() {
  const { address, chain } = useAccount();
  const token = chain ? EXAMPLE_TOKEN[chain.id] : undefined;

  const { data, isLoading, isError, error } = useReadContracts({
    contracts: [
      { address: token, abi: erc20Abi, functionName: 'symbol' },
      { address: token, abi: erc20Abi, functionName: 'decimals' },
      {
        address: token,
        abi: erc20Abi,
        functionName: 'balanceOf',
        args: address ? [address] : undefined,
      },
    ],
    query: { enabled: Boolean(address && token) },
  });

  if (!address) return null;

  if (!token) {
    return (
      <section className="card">
        <h2>Token balance</h2>
        <p className="muted">No example token configured for this network.</p>
      </section>
    );
  }

  // Each entry in `data` resolves independently: one call can revert while
  // the others succeed. Always narrow on `status` before touching `result`.
  const [symbolRes, decimalsRes, balanceRes] = data ?? [];
  const symbol =
    symbolRes?.status === 'success' ? symbolRes.result : undefined;
  const decimals =
    decimalsRes?.status === 'success' ? decimalsRes.result : undefined;
  const balance =
    balanceRes?.status === 'success' ? balanceRes.result : undefined;

  return (
    <section className="card">
      <h2>Token balance (ERC-20)</h2>

      <div className="row">
        <span>Contract</span>
        <span className="mono">{shortenAddress(token, 6)}</span>
      </div>
      <div className="row">
        <span>Symbol</span>
        <span className="mono">{symbol ?? '—'}</span>
      </div>
      <div className="row">
        <span>Decimals</span>
        <span className="mono">{decimals ?? '—'}</span>
      </div>
      <div className="row">
        <span>Balance</span>
        <span className="mono">
          {isLoading ? 'Loading…' : formatAmount(balance, decimals, 4)}{' '}
          {symbol ?? ''}
        </span>
      </div>
      <div className="row">
        <span>Raw</span>
        <span className="mono">{balance?.toString() ?? '—'}</span>
      </div>

      <p className="hint">
        Compare <em>Balance</em> and <em>Raw</em>. Same value, two
        representations. Getting <code>decimals</code> wrong is how a UI
        reports someone&apos;s money off by a factor of a trillion.
      </p>

      {isError && (
        <div className="status err">
          <strong>Read failed</strong>
          {error?.message}
        </div>
      )}
    </section>
  );
}
