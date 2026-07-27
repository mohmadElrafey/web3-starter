import { formatUnits } from 'viem';

/**
 * THE most important file in this project.
 *
 * Every on-chain amount is a BigInt of the token's smallest unit.
 * 1 ETH is not `1` — it is `1000000000000000000n` (18 decimals).
 * USDC uses 6 decimals, so 1 USDC is `1000000n`.
 *
 * Rules you must never break:
 *   1. Never put a chain amount into a JS `number`. 2^53 is smaller than
 *      many real balances, so you silently lose precision — and precision
 *      loss here means wrong money on screen.
 *   2. Never hardcode 18. Always read `decimals()` from the token.
 *   3. Convert to a string only at the very last step, for display.
 */

/** Truncate (never round up) to `maxDecimals` places for display. */
export function formatAmount(
  value: bigint | undefined,
  decimals: number | undefined,
  maxDecimals = 4,
): string {
  if (value === undefined || decimals === undefined) return '—';

  const full = formatUnits(value, decimals);
  const [whole, fraction = ''] = full.split('.');

  // Group the integer part: 1234567 -> 1,234,567
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (maxDecimals === 0) return grouped;

  // Truncate, don't round — showing 1.0000 for 0.99999 would be a lie,
  // and rounding *up* a balance is how users end up with failed transactions.
  const trimmed = fraction.slice(0, maxDecimals).replace(/0+$/, '');
  return trimmed ? `${grouped}.${trimmed}` : grouped;
}

/** 0x1234...abcd — the standard way to show an address in a UI. */
export function shortenAddress(address: string | undefined, chars = 4): string {
  if (!address) return '—';
  return `${address.slice(0, 2 + chars)}...${address.slice(-chars)}`;
}

/** Block explorer link for a tx hash or an address. */
export function explorerUrl(
  chainId: number,
  kind: 'tx' | 'address',
  value: string,
): string {
  const base =
    chainId === 11155111
      ? 'https://sepolia.etherscan.io'
      : 'https://etherscan.io';
  return `${base}/${kind}/${value}`;
}
