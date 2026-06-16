# Audit Round 03 - Judge Usability and RFB01 Visibility

## Observed weakness

The command-line RFB01 demo was strong, but the static web demo did not show it.
Asynchronous judges may click the live page and never run the CLI.

## Fix shipped

- Added an RFB01 autonomous buyer table to `web/index.html`.
- The page now shows:
  - resources discovered;
  - buy/skip decisions;
  - price;
  - net value;
  - skip reasons for budget, duplicate cache, and low provider score.

## Score impact

This improves judge usability and agentic sophistication communication. It does
not replace the CLI/test proof; it makes the proof visible.

## Remaining risk

The web table is currently static and mirrors the scenario. A later build should
load JSON output from the simulator or render from a shared artifact to avoid
drift.

