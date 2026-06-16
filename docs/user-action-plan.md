# SignalBond User Action Plan

This is the remaining work that cannot be completed honestly by local code
alone.

## Priority 1 - Recruit 3 real providers or reviewers

Goal:

- turn `externalProviderRows` from `0` to at least `3`;
- collect post-Jun-15 human evidence;
- improve the traction score from the current strict cap.

Use:

- `docs/provider-intake.md`
- GitHub issue #1

Ask each person for:

- handle;
- role;
- one signal, review, or feedback note;
- price in USDC, even if tiny;
- consent to credit their handle;
- optional Arc testnet wallet;
- one concrete feedback item.

Only add them to `traction/providers.csv` when consent is explicit.

## Priority 2 - Pay at least one external provider on Arc testnet

Goal:

- turn `verifiedExternalArcPayments` from `0` to at least `1`;
- prove the payment rail works outside the operator-demo wallet.

Do not pay until the provider gives a wallet and consent.

After payment:

```bash
npm run ledger:verify-receipts
npm run ledger:validate
npm test
```

The validator should show:

```text
verifiedExternalArcPayments >= 1
```

## Priority 3 - Record the 2-3 minute demo video

Use:

- `docs/video-script.md`
- `docs/judge-demo-checklist.md`
- hosted demo: https://ccheh.github.io/signalbond/

Say clearly:

- current Arc receipts are operator-demo unless external provider payments are
  added;
- current outcome ROI is simulator-sourced;
- Plinth fresh outcome verification is the next milestone unless completed
  before submission.

## Priority 4 - Fresh Plinth outcome loop

This is the hardest remaining upgrade.

Goal:

1. external provider publishes or reviews one paid signal;
2. agent buys it with Arc testnet USDC;
3. a fresh trade receipt is generated;
4. Plinth posts a fresh verification receipt;
5. `artifacts/proof-bundle.json` is updated with:

```json
{
  "evidenceLevel": "fresh-plinth-verified",
  "freshTradeTx": "0x...",
  "freshVerificationTx": "0x..."
}
```

Only then should the project claim fresh verified trading outcome attribution.

## Current strict status

```text
strict scorecard: 5.5/10
externalProviderRows: 0
verifiedExternalArcPayments: 0
readyForStandoutTraction: false
readyForGrandPrizeReceipts: false
```

The code, hosted demo, proof bundle, and judge package are ready. The remaining
work is real-world evidence.
