# After-Action Learning

SignalBond should not be a static signal board. The core loop is:

1. agent buys a paid resource;
2. agent acts with Plinth vault capital;
3. Plinth verifier recomputes the outcome;
4. provider score updates;
5. the next RFB01 buying round uses the updated score.

Run:

```bash
node demo/learning-loop.js
```

The first implementation feeds `SignalBond` verification receipts into the
RFB01 resource market. Providers with useful verified outcomes get higher
scores in the next round.

## Why this matters for RFB01

Without learning, "autonomous paying agent" can degrade into a static heuristic.
With learning, the agent becomes economically adaptive:

- paid sources that create verified value get more future demand;
- paid sources that underperform should lose demand or bond;
- budgets shift toward better sources over time.

## Honest limit

The current learning loop updates scores from a deterministic demo. The Lepton
submission should replace or supplement this with external provider rows and
real Arc testnet payment receipts.

