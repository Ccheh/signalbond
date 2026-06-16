# SignalBond Demo Video Script

Target length: 2-3 minutes.

## 0:00-0:20 - Problem

AI trading agents need to buy tiny pieces of information: a funding alert, a
risk check, a market note, or an underwriter review. Today those purchases are
hard to price and even harder to hold accountable.

SignalBond asks a narrow question: if an agent pays for a signal, can we later
measure whether that paid input was useful?

## 0:20-0:50 - Product

SignalBond is a paid alpha network prototype for AI trading agents.

Providers publish priced signals. An agent has a small USDC budget. The agent
ranks resources by expected value after price, avoids duplicate cached data,
and refuses weak providers.

Show the RFB 01 autonomous buyer table.

## 0:50-1:25 - Agentic Buyer

Run:

```bash
npm run rfb01
```

Explain that the agent is not just paying. It is deciding:

- what to buy;
- what to skip;
- how to stay under budget;
- how to avoid duplicated resources.

## 1:25-1:55 - Arc Receipts

Show:

```bash
npm run ledger:validate
```

Explain the strict evidence boundary:

- there are 3 RPC-verified Arc testnet ERC-20 USDC receipts;
- they are operator-demo payments;
- they prove payment mechanics, not external provider traction.

Open one explorer link from `traction/payments.csv`.

## 1:55-2:25 - Plinth Linkage Proof

Open:

```text
artifacts/proof-bundle.json
```

Explain that the proof bundle links one representative Arc payment receipt to a
post-Jun-15 Plinth linkage review transaction.

Say clearly:

The Plinth Aster verifier anchor is historical. SignalBond's new contribution
is the paid-signal layer, Arc receipt verification, and the proof linkage.

## 2:25-2:50 - What Is Missing

Be direct:

- external providers are not yet complete;
- current ROI is simulator-sourced;
- the next milestone is a fresh paid signal with fresh trade verification.

This honesty is part of the project: the ledger refuses to count operator-demo
rows as external traction.

## 2:50-3:00 - Close

SignalBond turns nanopayments into accountable machine commerce: agents can buy
small information inputs, then route future budget toward providers whose
signals produce measurable outcomes.

