# SignalBond Provider Intake

Use this when recruiting real providers for Lepton traction.

## One-Signal Ask

```text
I am testing SignalBond, a paid alpha network prototype for AI trading agents.

The ask is small: publish one signal that an AI trading agent might pay
0.005-0.05 USDC to unlock.

I need:
- title
- 1-2 sentence thesis
- price in USDC
- confidence or expected edge
- optional wallet
- consent to credit your handle in the traction table

The current demo has real Arc testnet receipts, but I still need real external
provider input. I will mark your row as user-confirmed only if you explicitly
approve it.
```

## Required Fields

Add one row to `traction/providers.csv` only after consent.

```text
date
handle
role
signal_title
price_usdc
status
evidence_type=user-confirmed
evidence_url or evidence_note
wallet
consent_to_credit=true
verified_at
feedback
change_made
```

## What Counts

Strong provider evidence:

- public Discord/X/GitHub comment;
- DM proof retained privately and summarized in `evidence_note`;
- wallet-signed message;
- provider explicitly consents to being credited;
- feedback causes a product change.

Weak evidence:

- self-created fake provider;
- operator-demo row;
- private note with no consent;
- copied market text without a person behind it.

## Ledger Rule

Only count a payment as verified after:

```bash
npm run ledger:verify-receipts
npm run ledger:validate
```

The validator must show `verifiedExternalArcPayments` increasing before the row
can support external traction.

