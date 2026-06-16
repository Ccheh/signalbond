# SignalBond Demo Artifacts

Generated from the deterministic local demos.

Hosted demo: https://ccheh.github.io/signalbond/

Judge checklist: docs/judge-demo-checklist.md
Video script: docs/video-script.md
Provider intake: docs/provider-intake.md

## Main SignalBond loop

- Signals offered: 4
- Signals bought: 3
- Budget spent: 0.036 USDC
- Simulated outcome PnL: 2.787235 USDC
- Provider revenue: 0.036 USDC
- Outcome source: simulator

## RFB01 autonomous buyer

- Resources discovered: 7
- Resources bought: 4
- Resources skipped: 3
- Budget spent: 0.047 USDC
- Remaining budget: 0.003 USDC
- Task completed: true

## Lepton scorecard

- Strict weighted score: 5.5/10
- Raw weighted score before evidence caps: 6.8/10
- Agentic sophistication: 10/10
- Traction: 2/10
- Circle tool usage: 10/10
- Innovation: 6/10
- Code quality: 10/10
- Strict caps applied: 6/10 - no user-confirmed external providers; 6.4/10 - no fresh Plinth-verified outcome receipt; 5.5/10 - prototype proof only: no external traction and no fresh verified trading outcome

## Ledger status

- External provider rows: 0
- Payment rows: 3
- RPC-verified Arc tx hashes: 3
- User-confirmed external providers: 0
- Operator-demo payments: 3

## Proof bundle

- Payment tx: 0x46890d318f9a8d3969ec294fae327a04c22182697d4d165c57e60034cfaf6d0b
- Linkage review tx: 0xfb6ba0e4bed58514eeb2fab164e7b12b96d28b2f136b8af9f2422426f0a49ee3
- Review hash: 0x6d943e81d6497922b1cb785088e88315907f3088d84c48ad5312de9a37d307a6
- Evidence level: operator-demo-with-real-arc-receipts
- Limitation: The Arc payment and linkage review are post-Jun-15. The Plinth Aster verifier anchor is historical and is used as an architecture proof, not as new Lepton traction.

## Learning loop

- Providers updated from simulated outcomes: 2
- Before purchases: res-backtest-compute, res-macro-note, res-funding-fast, res-depth-cheap-duplicate
- After purchases: res-backtest-compute, res-macro-note, res-funding-fast, res-depth-cheap-duplicate

Honest limit: simulator artifacts are not traction by themselves. They are the
repeatable evidence package judges can run locally while real provider/payment
rows are collected.
