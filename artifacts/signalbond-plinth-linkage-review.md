# SignalBond Plinth Linkage Review

Generated: 2026-06-16T06:11:18.297Z

## Scope

This is a post-Jun-15 SignalBond attribution review. It links one real Arc
testnet payment receipt to the existing Plinth verifiable-PnL pattern for Vault
#5. It does not claim that the May Aster trade happened during Lepton, and it
does not count operator-demo rows as external user traction.

## SignalBond payment evidence

- Signal ID: sig-btc-funding-001
- Payment ID: pay-arc-001
- Provider: operator-demo-funding
- Provider wallet: 0xF2745f5ed1Dee216da4D87ce88f24fA93939cd95
- Amount: 0.012 USDC
- Arc chain ID: 5042002
- Payment tx: 0x46890d318f9a8d3969ec294fae327a04c22182697d4d165c57e60034cfaf6d0b
- Explorer: https://testnet.arcscan.app/tx/0x46890d318f9a8d3969ec294fae327a04c22182697d4d165c57e60034cfaf6d0b
- RPC proof: status=1, block=47284120, token=0x3600000000000000000000000000000000000000, atomic=12000

## Outcome attribution

- Local outcome source: simulator
- Simulated outcome PnL: 0.139827 USDC
- ROI multiple: 11.652x
- Provider score: 74 -> 79.83

## Plinth verifier anchor

- Plinth contract: 0xc2994ce3df612ebd2f898244a992a0bbfef86627
- Vault ID: 0xefb495a02c14af970104d62e9623d83eea8d0b725dea9ffd6b7aa479284430fc
- Historical reportPnL tx: 0x0f15c4e1e0583aa14fc28ce1f0c1cb680efee5f5f2147d18bdf915d148d41002
- Historical UnderwriterReviewPosted tx: 0x7ee06f9c18faf6e9c05fee9136ec3b8bc6ce06f7a934d7735342480ba5bad8e5
- Reported delta in Plinth docs: 0.00%

## Interpretation

The SignalBond-specific new evidence is the Arc payment receipt and this
linkage review. The Plinth transactions above are reused as the verifier
anchor: they show the existing PnL-reconciliation pattern that SignalBond uses
to turn paid inputs into provider ROI and score updates.
