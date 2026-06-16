# SignalBond

> A paid alpha network for AI trading agents, powered by Plinth.

SignalBond is the Lepton-era product layer on top of Plinth. Plinth gives an
AI trading agent a non-custodial USDC vault and verifiable PnL. SignalBond adds
the missing market around it: agents can autonomously buy tiny paid signals,
research, data, or underwriter reviews; measure simulated outcomes today; and
graduate useful inputs into Plinth-verified capital outcomes.

## Current evidence level

This repository currently ships a deterministic simulator, an RFB 01
autonomous-buyer demo, RPC-backed ledger validation, real Arc testnet payment
receipts, a Plinth linkage proof bundle, and generated judge artifacts. Payment
rows distinguish `simulated` from `arc-testnet`, and Arc rows only count as
verified after `npm run ledger:verify-receipts` writes chain proof fields into
`traction/payments.csv`.

Do not read `x402-shaped` records as production Gateway settlement. The Lepton
goal is to turn the current operator-demo receipts into user-confirmed external
provider traction before submission.

The thesis is simple:

1. Creators and analysts should be paid per useful insight, not only by monthly
   subscriptions.
2. AI agents are the first natural buyers of sub-cent and cent-level paid
   information, because they can evaluate many sources continuously.
3. A paid signal is only worth trusting if its outcome is measurable.
4. Plinth already provides the verification pattern needed to turn paid alpha
   into an accountable market once fresh trade receipts are added.

## What judges can verify now

- Run the deterministic RFB 01 buyer simulator locally.
- Recompute the payment ledger and see that simulated rows are separated from
  Arc testnet rows.
- Replay three Arc testnet ERC-20 USDC payment receipts by RPC.
- Recompute the proof-bundle hash and inspect the post-Jun-15 Plinth linkage
  review transaction.
- Inspect the static hosted demo package and submission artifacts.

## What is not proven yet

- External provider traction is still zero until real people or teams publish,
  buy, or review signals after June 15.
- The current Arc receipts are operator-demo receipts, not market adoption.
- The Plinth Aster verifier anchor is historical architecture proof, not fresh
  Lepton trading PnL.
- A fresh paid signal -> fresh trade -> Plinth-verified PnL loop remains the
  next milestone.

The remaining human-side checklist is in
[`docs/user-action-plan.md`](docs/user-action-plan.md).

## Lepton fit

SignalBond is designed specifically for the Lepton Agents Hackathon brief:

| Lepton RFB | SignalBond fit |
| --- | --- |
| RFB 01 - Autonomous Paying Agents | A trading agent chooses which paid signals, APIs, and data streams are worth buying under a budget. |
| RFB 02 - Selling Agent Services via Nanopayments | Analysts, data agents, and underwriters sell research or verification per call. |
| RFB 03 - Agent-to-Agent Nanopayment Networks | Trading agents, research agents, data agents, and verifier agents transact with each other. |
| RFB 04 - Streaming and Continuous Payments | Real-time feeds can be priced per update or per second in the same budget engine. |
| RFB 05 - Nanopayment Infrastructure and Tooling | The ledger and ROI dashboard make agent spend and earnings inspectable. |
| RFB 06 - Creator and Publisher Monetization | Independent analysts can monetize a single signal or research note without subscriptions. |

Lepton says returning Agora projects are welcome, but only progress after
June 15 counts. SignalBond treats Plinth as the post-Agora base layer and
ships a new product surface: a paid signal market with outcome attribution.

## What changed from Plinth

Plinth answered:

> Can an AI trading agent manage outside USDC without becoming a custodian, and
> can its PnL be independently verified?

SignalBond answers:

> Can an AI trading agent autonomously buy paid information, route budget to the
> best providers, and build an auditable path from paid signals to measured
> capital outcomes?

That is a bigger product. Plinth is infrastructure. SignalBond is a market.

## Demo

The local simulator is intentionally dependency-free and auditable:

```bash
cd path\to\arc\signalbond
npm test
npm run scorecard
npm run ledger:validate
npm run artifacts
node demo/signalbond-sim.js
```

The chain proof replay uses Foundry `cast`, Arc RPC, and the local `.env`:

```bash
npm run ledger:verify-receipts
```

It runs this loop:

1. Load a set of paid alpha providers and signal offers.
2. Let the AI trading agent rank signals by expected value after price.
3. Spend a tiny USDC budget on selected signals.
4. Simulate trades linked to those purchased signals.
5. Recompute demo PnL from fills, then link real receipts to a Plinth review.
6. Attribute outcome ROI back to each signal provider.
7. Update provider reputation and bond outcomes.

RFB 01 has its own stricter demo because it is the hardest part of the brief:

```bash
node demo/rfb01-autonomous-buyer.js
```

That demo shows an agent discovering paid resources, ranking them by expected
value after price, avoiding duplicated cached data, respecting a daily budget,
and paying only for resources that clear the policy.

The hosted demo is:

```text
https://ccheh.github.io/signalbond/
```

The same static demo can be opened locally:

```text
path\to\arc\signalbond\web\index.html
```

## Product north star

The best version of SignalBond is not a generic signal marketplace. It is an
accountable alpha economy for machines:

- Agents buy information because it has measurable expected value.
- Providers earn because their work changes capital outcomes.
- Bad signals lose reputation or bonded capital.
- Users can distinguish simulator spend from RPC-verified Arc testnet receipts,
  then inspect provider revenue and outcome attribution.

## Proof bundle

The current proof bundle lives at `artifacts/proof-bundle.json`.

It contains:

- a representative RPC-verified Arc testnet ERC-20 USDC payment receipt;
- one post-Jun-15 Plinth `UnderwriterReviewPosted` linkage transaction for
  that receipt;
- a review hash and review URI;
- a clear limitation that the Plinth Aster verifier anchor is historical and is
  reused as the architecture proof, not counted as new Lepton traction.

The full ledger currently contains three RPC-verified operator-demo receipts,
all paid to one operator-controlled demo wallet. Those receipts prove the Arc
payment rail, not external user traction.

## Hackathon definition of done

For Lepton, the submission should prove all four judging categories:

| Category | Target proof |
| --- | --- |
| Agentic sophistication | Agent autonomously selects paid signals under a budget and refuses bad EV purchases. |
| Traction | At least 3-5 real humans or teams publish signals, buy signals, or review the demo after June 15. |
| Circle tool usage | Arc USDC, x402/Nanopayments-shaped payment records, Plinth vault/verifier, public GitHub. |
| Innovation | Outcome-attributed paid alpha: not just pay-per-call, but pay-per-call with measurable capital impact and a Plinth verification path. |

## Short pitch

SignalBond is a paid alpha network prototype for AI trading agents. Agents
spend tiny USDC payments on research, data, and underwriter reviews; the current
build records RPC-verified Arc receipts and links one representative receipt to
a Plinth review anchor. The production target is accountable machine commerce:
paid inputs scored by fresh, Plinth-verified capital outcomes.
