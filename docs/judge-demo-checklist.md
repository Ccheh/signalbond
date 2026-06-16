# SignalBond Judge Demo Checklist

This checklist is for a strict Lepton review. It separates what is already
provable from what still requires external users.

## Hosted Demo

Open:

```text
https://ccheh.github.io/signalbond/
```

The page should show:

- RFB 01 autonomous buyer behavior;
- 3 RPC-verified Arc testnet ERC-20 USDC operator-demo receipts;
- one Plinth linkage review transaction;
- a clear warning that external provider traction is still open.

## Local Repro

```bash
git clone https://github.com/Ccheh/signalbond.git
cd signalbond
npm test
npm run ledger:validate
npm run scorecard
npm run artifacts
```

Expected status:

```text
verifiedArcPayments = 3
externalProviderRows = 0
readyForStandoutTraction = false
readyForGrandPrizeReceipts = false
```

## Chain Proof Replay

Requires Foundry `cast`, Arc RPC, and the local environment variables.

```bash
npm run ledger:verify-receipts
npm test
```

The verifier should confirm:

- chain ID `5042002`;
- Arc testnet ERC-20 USDC token
  `0x3600000000000000000000000000000000000000`;
- successful tx status;
- `from_address == buyer_wallet`;
- `to_address == provider_wallet`;
- amount matches the CSV price in 6-decimal atomic units.

## Proof Bundle

Open:

```text
artifacts/proof-bundle.json
```

The bundle links:

- one representative Arc payment receipt;
- buyer wallet;
- provider wallet;
- Plinth vault ID;
- Plinth linkage review tx;
- review hash;
- content-addressed review file.

Recompute the review hash:

```powershell
$proof = Get-Content -Raw artifacts\proof-bundle.json | ConvertFrom-Json
cast keccak (Get-Content -Raw $proof.reviewFile)
```

The result must equal `reviewHash`.

## Known Limits

- Current receipts are operator-demo receipts, not external user traction.
- Current outcome ROI in the local demo is simulator-sourced.
- The Plinth Aster verifier anchor is historical and is not counted as new
  Lepton traction.
- The next milestone is one fresh paid signal that leads to a fresh trade
  receipt and Plinth-verified PnL attribution.

