/**
 * A minimal ERC-20 ABI.
 *
 * The ABI (Application Binary Interface) is the contract's "type definition":
 * it tells viem how to encode a function call into bytes and how to decode
 * the bytes that come back. You do NOT need the whole ABI — only the entries
 * for the functions and events you actually touch.
 *
 * `as const` is doing real work here: it lets viem infer that
 * `balanceOf` returns `bigint` and takes one `0x${string}` argument, so
 * `useReadContract` is fully typed with zero manual generics.
 */
export const erc20Abi = [
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'decimals',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
  },
  {
    type: 'function',
    name: 'symbol',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
  },
  {
    type: 'function',
    name: 'transfer',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'event',
    name: 'Transfer',
    inputs: [
      { name: 'from', type: 'address', indexed: true },
      { name: 'to', type: 'address', indexed: true },
      { name: 'value', type: 'uint256', indexed: false },
    ],
  },
] as const;

/**
 * Example token per chain.
 *
 * Note the same logical token has a DIFFERENT address on every chain.
 * Hardcoding one address and forgetting to switch it on chain change is
 * one of the most common bugs in Web3 frontends — the read just returns
 * nothing, or worse, hits an unrelated contract.
 */
export const EXAMPLE_TOKEN: Record<number, `0x${string}`> = {
  11155111: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238', // USDC on Sepolia
  1: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC on Mainnet
};
