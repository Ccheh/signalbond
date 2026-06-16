# SignalBond Engineering Roadmap

The project should move from simulator to Arc evidence in small, judge-visible
steps. Avoid the trap of building a huge hidden system with no users.

## M0 - Product shell and deterministic demo

Status: shipped in this directory.

Acceptance criteria:

- public README;
- RFB mapping;
- 10+ iteration log;
- deterministic signal-buying simulator;
- static dashboard;
- tests for the simulator.

Why it matters:

- Judges can understand the idea without running a chain node.
- The logic is auditable and repeatable.

## M1 - Traction ledger

Goal:

- Recruit 3-5 humans or teams to provide one signal each.

Artifacts:

- `traction/providers.csv`;
- screenshot or Discord consent for each provider;
- signal title, price, handle, source type, and feedback;
- simulator run with their signals.

Acceptance criteria:

- at least 3 provider handles;
- at least 5 published signals;
- at least 10 simulated purchases;
- at least 1 concrete product change caused by feedback.

Why it matters:

- Lepton weighs traction at 30%.
- Canteen explicitly penalizes building in the blind.

## M2 - Arc testnet payment receipts

Goal:

- Convert simulated x402-shaped records into real Arc testnet USDC payment
  evidence where possible.

Minimal route:

- Use existing Cadence/Arc402 payment escrow if it is faster than integrating
  Gateway directly.
- Record payer, provider, amount, signal id, and tx hash.
- Keep amounts tiny but real on testnet.

Acceptance criteria:

- 3+ payment tx hashes;
- each tx maps to one signal id;
- web dashboard links to receipts;
- README distinguishes simulator records from chain receipts.

Why it matters:

- Circle tool usage becomes concrete, not narrative.

## M3 - Plinth verifier bridge

Goal:

- Attach SignalBond purchases to a Plinth vault and verifier output.

Minimal route:

- Use existing Plinth verifiable-PnL data first.
- Add a mapping from `signalId` to `tradeReceipt`.
- Export a `verificationReceipt.json` that contains cost, Plinth-verified PnL,
  and ROI once a fresh trade receipt exists.

Acceptance criteria:

- one Plinth vault id;
- one verifier receipt;
- one signal-to-trade attribution receipt;
- dashboard displays fresh Plinth-verified PnL.

Why it matters:

- This is the target innovation: paid signal plus verified outcome.

## M4 - Provider onboarding surface

Goal:

- Make it easy for a non-technical analyst to publish a signal.

Minimal route:

- A static form or local JSON editor is enough for hackathon.
- Fields: handle, wallet, title, summary, price, confidence, expected edge,
  expiry.

Acceptance criteria:

- a provider can publish in under 60 seconds;
- no wallet-heavy onboarding required for the first demo;
- exported JSON plugs into simulator.

Why it matters:

- It follows Canteen's distribution lesson: meet users where they are.

## M5 - Submission hardening

Goal:

- Make the repo easy for asynchronous judges.

Acceptance criteria:

- 3-minute video;
- live URL or static hosted dashboard;
- public GitHub repo;
- exact setup commands;
- honest limits;
- post-June-15 progress section;
- traction table.

## Scope guard

Do not build these before M1-M3:

- production slashing;
- complex dispute governance;
- full order book;
- broad public marketplace;
- anonymous accounts;
- KYC;
- real-money mainnet flow.

The winning path is not maximum protocol surface. It is a clear new behavior:

> An AI agent paid tiny USDC for information, used it, and Plinth verified
> whether it helped.
