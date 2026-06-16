# Audit Round 01 - Baseline and Hardcoded Demo Risk

## Baseline score

Machine scorecard: 8.0 / 10

| Area | Score | Main issue |
| --- | ---: | --- |
| Agentic sophistication | 10.0 | Strong, but RFB01 market was fixed to one built-in file. |
| Traction | 5.0 | CSVs existed but no schema validation or real entries. |
| Circle tool usage | 7.5 | x402-shaped records only; no real Arc receipts. |
| Innovation | 10.0 | Strong outcome-attributed paid alpha thesis. |
| Code quality | 10.0 | Tests existed, but no scorecard. |

## Fix shipped

- Added `demo/scorecard.js`.
- Added `demo/validate-ledgers.js`.
- Made RFB01 runner accept `--market <json>` so it is not tied to one hardcoded
  resource market.
- Added audit folder.

## Why it matters

RFB01 is strongest when the agent can evaluate arbitrary resource markets, not
only a curated demo. Ledger validation also separates real traction from
simulator evidence.

## Remaining risk

The ledgers are still empty. This is honest, but it keeps traction and Circle
receipt scores low until external people and Arc tx hashes are added.

