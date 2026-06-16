# Round 09 - Strict Evidence Audit

Date: 2026-06-16

## Audit posture

This pass treats the project like a judge would: simulator output, operator
payments, external traction, and Plinth verification must be separated.

## Blockers that cannot be faked

- External provider traction is still zero until real people or teams consent to
  be credited.
- Current Arc receipts are operator-demo receipts. They prove payment mechanics,
  not market adoption.
- Current outcome ROI is simulator-sourced.
- The Plinth Aster verifier anchor is historical architecture proof, not fresh
  Lepton trading PnL.

## Fixes made

- Tightened README language to split "what judges can verify now" from "what is
  not proven yet".
- Rewrote RFB, product, roadmap, traction, and submission language to avoid
  implying fresh verified trading PnL.
- Added judge checklist, video script, provider intake, and hosted demo package
  files.
- Made the scorecard stricter: if there are no user-confirmed external
  providers and no fresh Plinth-verified outcome receipt, the weighted score is
  capped at 5.5/10 even if the code and payment mechanics pass.

## Current strict verdict

SignalBond is honest as an Arc payment plus Plinth linkage mechanics prototype.
It is not yet honest to call it a live paid-alpha marketplace, a traction win,
or a fresh verified trading-PnL loop.

## Next evidence to collect

1. Three user-confirmed providers or reviewers after June 15.
2. One tiny payment to an external provider wallet on Arc testnet.
3. One fresh paid signal linked to a fresh trade receipt.
4. One Plinth verification receipt for that fresh outcome.
