# Audit Round 05 - After-Action Learning

## Observed weakness

The agent could choose paid resources, and Plinth could verify outcomes, but the
two loops were not explicitly connected. That let a reviewer ask: "Does the
agent learn, or is this just a static scoring table?"

## Fix shipped

- Added `demo/learning-loop.js`.
- Added `demo/learning-loop.test.js`.
- Added `docs/after-action-learning.md`.
- Added learning output to generated artifacts.

## Score impact

This strengthens Agentic Sophistication and Innovation:

- provider scores update from verified ROI;
- next RFB01 buying round consumes updated scores;
- paid inputs become part of a repeated market, not a one-off purchase.

## Remaining risk

The loop is deterministic until external providers and real receipts are added.
The next frontier is real Arc testnet payments plus live provider feedback.

