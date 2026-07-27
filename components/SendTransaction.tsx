'use client';

import { useState } from 'react';
import {
  useAccount,
  useSendTransaction,
  useWaitForTransactionReceipt,
  useEstimateFeesPerGas,
} from 'wagmi';
import { parseEther, isAddress, formatGwei } from 'viem';
import { explorerUrl, shortenAddress } from '@/lib/format';

/**
 * ── THE HARD PART OF WEB3 FRONTEND ──────────────────────────────────────
 *
 * A REST call has two outcomes: resolved or rejected. A transaction has SIX,
 * and they happen minutes apart:
 *
 *   1. idle      — nothing started
 *   2. signing   — wallet popup is open; the user may reject
 *   3. submitted — signed and broadcast; you have a HASH but NOT a result
 *   4. mining    — included in a block, waiting for confirmations
 *   5. success   — mined AND status === 'success'
 *   6. reverted  — MINED, gas spent, and it FAILED
 *
 * State 6 is the one that catches every newcomer. `useSendTransaction`
 * resolving successfully only means the transaction was *broadcast*.
 * A reverted transaction is a perfectly successful broadcast of a failing
 * operation. You must check `receipt.status` — if you show "Done!" on the
 * hash alone, you will lie to your users.
 *
 * Two hooks, two jobs:
 *   useSendTransaction        → states 2 and 3 (talking to the wallet)
 *   useWaitForTransactionReceipt → states 4, 5 and 6 (watching the chain)
 */
export function SendTransaction() {
  const { address, chain } = useAccount();
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('0.001');

  const { data: fees } = useEstimateFeesPerGas({
    query: { enabled: Boolean(chain) },
  });

  const {
    data: hash,
    sendTransaction,
    isPending: isSigning,
    error: sendError,
    reset,
  } = useSendTransaction();

  const {
    data: receipt,
    isLoading: isMining,
    error: receiptError,
  } = useWaitForTransactionReceipt({
    hash,
    confirmations: 1,
  });

  if (!address) return null;

  const recipientValid = isAddress(to);
  let parsed: bigint | undefined;
  try {
    // parseEther is the inverse of formatUnits: "0.001" -> 1000000000000000n
    // It throws on garbage input, so it doubles as validation.
    parsed = amount ? parseEther(amount) : undefined;
  } catch {
    parsed = undefined;
  }

  const canSend =
    recipientValid && parsed !== undefined && parsed > 0n && !isSigning && !isMining;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!recipientValid || parsed === undefined) return;
    sendTransaction({ to: to as `0x${string}`, value: parsed });
  }

  // Reverted is a *mined* receipt with status 'reverted'. Distinct from
  // "it never made it onto the chain", and the user needs to know which.
  const isReverted = receipt?.status === 'reverted';
  const isSuccess = receipt?.status === 'success';

  return (
    <section className="card">
      <h2>Send transaction</h2>

      <form onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="to">Recipient address</label>
          <input
            id="to"
            className="mono"
            style={{ textAlign: 'left' }}
            placeholder="0x…"
            value={to}
            onChange={(e) => setTo(e.target.value.trim())}
            spellCheck={false}
          />
          {to && !recipientValid && (
            <p className="muted" style={{ marginTop: '0.35rem' }}>
              Not a valid address. Validate before enabling the button —
              a typo here sends funds into a hole forever.
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="amount">Amount (ETH)</label>
          <input
            id="amount"
            className="mono"
            style={{ textAlign: 'left' }}
            value={amount}
            onChange={(e) => setAmount(e.target.value.trim())}
            spellCheck={false}
          />
          <p className="muted" style={{ marginTop: '0.35rem' }}>
            = {parsed !== undefined ? `${parsed.toString()} wei` : 'invalid'}
          </p>
        </div>

        <div className="actions">
          <button type="submit" className="primary" disabled={!canSend}>
            {isSigning ? 'Confirm in wallet…' : isMining ? 'Mining…' : 'Send'}
          </button>
          {(hash || sendError) && (
            <button type="button" onClick={() => reset()}>
              Reset
            </button>
          )}
        </div>
      </form>

      {/* EIP-1559 (Chapter 10 of the book): every tx carries a base fee that
          is burned plus a priority tip. This is what your gas UI is built on. */}
      {fees?.maxFeePerGas !== undefined && (
        <div className="row" style={{ marginTop: '1rem' }}>
          <span>Est. max fee / gas</span>
          <span className="mono">
            {Number(formatGwei(fees.maxFeePerGas)).toFixed(2)} gwei
          </span>
        </div>
      )}

      {/* ── State 2 rejected ── */}
      {sendError && (
        <div className="status err">
          <strong>Not sent</strong>
          {sendError.message.includes('User rejected')
            ? 'You rejected the request in your wallet. Nothing was broadcast and nothing was charged.'
            : sendError.message}
        </div>
      )}

      {/* ── State 3/4: we have a hash, outcome still unknown ── */}
      {hash && !receipt && (
        <div className="status pending">
          <strong>{isMining ? 'Mining…' : 'Broadcast'}</strong>
          The transaction is on the network but the result is not known yet.
          <br />
          <a
            href={explorerUrl(chain?.id ?? 11155111, 'tx', hash)}
            target="_blank"
            rel="noreferrer noopener"
          >
            {shortenAddress(hash, 8)} ↗
          </a>
        </div>
      )}

      {/* ── State 5 ── */}
      {isSuccess && (
        <div className="status ok">
          <strong>Confirmed</strong>
          Mined in block {receipt.blockNumber.toString()}, gas used{' '}
          {receipt.gasUsed.toString()}.
          <br />
          <a
            href={explorerUrl(chain?.id ?? 11155111, 'tx', receipt.transactionHash)}
            target="_blank"
            rel="noreferrer noopener"
          >
            View on explorer ↗
          </a>
        </div>
      )}

      {/* ── State 6: the one everybody forgets ── */}
      {isReverted && (
        <div className="status err">
          <strong>Reverted</strong>
          The transaction was mined and <em>failed</em>. The gas was still
          spent. This is why a hash alone is never proof of success.
        </div>
      )}

      {receiptError && (
        <div className="status err">
          <strong>Could not read receipt</strong>
          {receiptError.message}
        </div>
      )}
    </section>
  );
}
