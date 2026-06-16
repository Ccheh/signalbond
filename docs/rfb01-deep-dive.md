# RFB 01 Deep Dive - Autonomous Paying Agents

RFB 01 is the hardest SignalBond claim because the bar is higher than "a script
made a payment." The agent must show a real economic decision.

## What RFB 01 asks for

The agent needs paid APIs, premium data, or compute. It should autonomously:

- discover resources;
- evaluate cost vs value;
- allocate a budget;
- decide whether to cache or re-fetch;
- route across providers;
- pay only when the resource is worth it.

## Why this is hard

Payment is not the hard part. The hard parts are:

1. **Pre-purchase valuation** - the agent must estimate whether a resource is
   worth buying before it can see the full result.
2. **Budget discipline** - a naive agent buys everything and calls it
   autonomy. A real one says no.
3. **Caching** - if two providers sell the same data, the agent should not pay
   twice unless freshness matters.
4. **Quality uncertainty** - the cheapest provider is not always best.
5. **After-action learning** - buying decisions should improve after outcomes
   are verified.

## SignalBond implementation

The local RFB 01 demo is:

```bash
node demo/rfb01-autonomous-buyer.js
```

It implements:

- a resource market with paid APIs, research notes, and compute;
- provider reputation thresholds;
- max single-purchase policy;
- expected-value scoring;
- latency and staleness penalties;
- cache-key deduplication;
- daily budget enforcement;
- x402-shaped payment records.
- a cache-aware budget optimizer, rather than a simple greedy sorter.

The policy is deliberately explainable:

```text
base value = capital at risk * expected edge bps * confidence * provider score
net value = base value - price - latency penalty - staleness penalty

candidate if:
  provider score >= threshold
  price <= max single purchase
  net value > 0

then choose the portfolio that:
  maximizes total net value
  stays within daily budget
  selects at most one resource per cache key
```

This is more judge-friendly than an opaque LLM claim. We can later let an LLM
propose resources, but the final buy/no-buy policy should stay auditable.

## Demo result

The current scenario:

- discovers 6 paid resources;
- discovers 7 paid resources;
- buys 4;
- rejects 1 low-reputation social signal;
- skips 2 duplicate resources because the optimizer can choose at most one
  resource per cache key;
- chooses a cheaper depth fallback because it creates a higher total portfolio
  utility under the 0.05 USDC budget;
- spends 0.047 USDC of a 0.05 USDC budget;
- leaves 0.003 USDC unspent;
- completes the task threshold.

## How this connects to Plinth

RFB 01 asks whether the agent can buy resources intelligently. Plinth answers
what happens afterward:

1. SignalBond buyer spends small USDC on resources.
2. Agent trades with Plinth vault capital.
3. Plinth verifier recomputes PnL.
4. SignalBond updates provider reputation based on verified outcome.

That closes the loop RFB 01 alone does not solve: not just "did the agent buy
data?" but "was buying that data worth it?"

## What still needs real-world proof

For Lepton, the next upgrades are:

- replace x402-shaped records with 3+ real Arc testnet payment receipts;
- add at least 3 external provider signals;
- add a before/after run showing provider reputation changes after verified
  outcomes;
- show one resource the agent refuses even though budget remains.
