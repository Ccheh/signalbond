# SignalBond Product Spec

## Product sentence

SignalBond lets AI trading agents buy tiny paid signals, attribute simulated
outcomes today, and graduate useful inputs into Plinth-verified capital
outcomes.

## Actors

### Signal provider

A human analyst, data agent, research bot, or underwriter who sells an input:

- market insight;
- risk warning;
- data update;
- strategy note;
- verification review.

Provider goals:

- earn per useful signal;
- build reputation from measured ROI first, then verified ROI as fresh trade
  receipts are added;
- optionally post a USDC bond to signal confidence.

### Trading agent

An AI agent managing or advising a Plinth vault.

Agent goals:

- spend within a budget;
- buy only positive-EV information;
- avoid low-quality providers;
- improve measured outcomes and, later, verified PnL.

### Plinth vault investor

A depositor in a Plinth vault.

Investor goals:

- know what paid inputs the agent bought;
- know whether spending improved outcomes;
- redeem from the vault at NAV.

### Underwriter

A verifier that recomputes PnL from venue trade history and posts a review.

Underwriter goals:

- earn per verification;
- provide objective capital-accounting proof;
- help rank signal providers.

## Core objects

### SignalOffer

```json
{
  "id": "sig-btc-funding-001",
  "provider": "FundingFarmer",
  "sourceType": "single",
  "title": "BTC perp funding inversion",
  "priceUsdc": 0.012,
  "bondUsdc": 0.25,
  "confidence": 0.72,
  "expectedEdgeBps": 18,
  "expiresAt": "2026-06-18T00:00:00Z",
  "contentHash": "sha256:..."
}
```

### SignalPurchase

```json
{
  "id": "pay-001",
  "agent": "PlinthAgent-5",
  "signalId": "sig-btc-funding-001",
  "amountUsdc": 0.012,
  "rail": "x402-shaped",
  "timestamp": "2026-06-16T12:00:00Z"
}
```

### TradeReceipt

```json
{
  "id": "trade-001",
  "signalId": "sig-btc-funding-001",
  "venue": "Aster L1",
  "side": "long",
  "entry": 66500,
  "exit": 66642,
  "notionalUsdc": 80,
  "feesUsdc": 0.031
}
```

### VerificationReceipt

```json
{
  "signalId": "sig-btc-funding-001",
  "outcomePnlUsdc": 0.1398,
  "verificationSource": "simulator",
  "signalCostUsdc": 0.012,
  "roiMultiple": 11.65,
  "verdict": "useful"
}
```

Real proof bundles add `verificationSource=plinth-linkage-review` plus Arc
payment tx, review tx, review hash, and review URI.

## Agent buying policy

The first policy is deliberately explainable:

```text
expected_value = capital * expectedEdgeBps / 10000 * confidence
net_value = expected_value - priceUsdc
buy if:
  net_value > 0
  providerScore >= minProviderScore
  remainingBudget >= priceUsdc
  signal not expired
```

This is enough to prove agentic behavior without hiding behind an opaque LLM.
Later versions can let an LLM propose purchases, but the final decision should
stay auditable.

## Provider outcome policy

First demo:

- simulated outcome PnL > 5x signal cost: useful;
- simulated outcome PnL between 0 and 5x cost: neutral;
- simulated outcome PnL < -2x signal cost: harmful;
- otherwise inconclusive.

Bond policy:

- useful: no slash, reputation increases;
- neutral: no slash, reputation mostly unchanged;
- harmful: slash a small fraction of posted bond;
- inconclusive: no slash.

This avoids pretending every losing trade is fraud.

## MVP workflow

1. Provider publishes signal.
2. Agent evaluates offers under a daily USDC budget.
3. Agent buys selected signals.
4. Payment ledger records tiny USDC spend.
5. Demo execution links simulated trades to bought signals.
6. Proof bundle links real payment receipts to the Plinth verification pattern.
7. SignalBond attributes outcome ROI back to provider.
8. Dashboard shows spend, revenue, ROI, and reputation.

## Scope for Lepton

Must ship:

- static web demo;
- deterministic simulator;
- public docs;
- RFB mapping;
- under-3-minute video script;
- traction outreach kit;
- at least one post-June-15 commit series.

Should ship if time allows:

- RPC-verified Arc testnet payment receipts;
- x402-compatible payment authorization shape;
- Plinth vault link and verifier link;
- provider submission form;
- JSON export for judges.

Should not ship yet:

- real-money production slashing;
- KYC;
- complex oracle governance;
- anonymous public marketplace;
- LLM-only black-box buying policy.
