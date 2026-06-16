# Audit Round 08 - Real Receipts and Proof Integrity

Date: 2026-06-16

Scope:

- Arc testnet ERC-20 USDC payment receipts
- provider/payment ledger credibility
- Plinth linkage proof bundle
- public submission wording

## Findings Addressed

### 1. Receipt hash shape was not enough

Risk: a 32-byte `0x...` string could look like a transaction without proving
that it exists, succeeded, paid the listed provider, used Arc testnet, or moved
the stated USDC amount.

Fix:

- added `demo/verify-arc-receipts.js`;
- pinned Arc testnet chain ID `5042002`;
- pinned Arc testnet ERC-20 USDC address
  `0x3600000000000000000000000000000000000000`;
- verified receipt status, block number, payer, provider wallet, token address,
  atomic amount, and ERC-20 `Transfer` log;
- wrote verification fields back into `traction/payments.csv`.

### 2. Buyer identity was not proven

Risk: the prior verifier proved that a wallet paid the provider, but not that
the ledger's named buyer matched the payer.

Fix:

- added `buyer_wallet` to `traction/payments.csv`;
- updated receipt verification to require `from_address == buyer_wallet`;
- updated tests and proof bundle to cross-check the buyer wallet.

### 3. Operator-demo receipts could be mistaken for external traction

Risk: real Arc receipts are useful, but they do not prove external provider
traction when all providers are operator-demo rows.

Fix:

- added explicit `evidence_type=operator-demo|user-confirmed`;
- kept `externalProviderRows=0`;
- changed scorecard headline to include evidence warnings;
- kept `readyForStandoutTraction=false` and `readyForGrandPrizeReceipts=false`.

### 4. Plinth linkage review needed its own proof

Risk: proof bundle stored a review transaction hash but did not prove the review
transaction succeeded or emitted the expected review hash.

Fix:

- upgraded `demo/post-plinth-linkage-review.js` to verify the Plinth review tx;
- recorded chain ID, block, status, sender, target contract, and verification
  method in `artifacts/proof-bundle.json`;
- added `demo/proof-bundle.test.js` coverage.

### 5. Review URI could be overwritten

Risk: a fixed `reviewUri` on GitHub could be overwritten by a later script run,
breaking hash reproducibility for an older on-chain review.

Fix:

- review files are now content-addressed by hash prefix, e.g.
  `artifacts/signalbond-plinth-linkage-review-6d943e81.md`;
- the proof bundle points to that immutable-by-convention path;
- the test recomputes `cast keccak` over the review file and checks it matches
  the on-chain review hash.

## Current Evidence State

- 3 RPC-verified operator-demo Arc testnet ERC-20 USDC receipts.
- 1 representative receipt linked to a Plinth `UnderwriterReviewPosted` event.
- 0 user-confirmed external providers.
- 3/10 target payment rows.
- Weighted evidence score: 7.6/10.

The current state proves the payment/proof mechanics. It does not yet prove
external user traction.

