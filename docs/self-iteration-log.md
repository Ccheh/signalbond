# SignalBond Self-Iteration Log

This document records the product thinking. The goal is not to make a polished
Plinth resubmission. The goal is to turn the Agora-winning Plinth foundation
into a Lepton-native product that solves real RFB pain.

## Iteration 01 - Resubmit Plinth as-is

Hypothesis:

- Plinth already won Standout at Agora, so submit it again.

What it solves:

- Capital custody and verifiable PnL for AI trading agents.

Why it fails:

- Lepton says only progress after June 15 counts.
- It would look like a polished re-run.
- It does not naturally show nanopayments or creator monetization.

Decision:

- Reject. Plinth becomes the engine, not the submission.

## Iteration 02 - Add a payment button to Plinth

Hypothesis:

- Add per-vault management fee payments and call it Lepton-aligned.

What it solves:

- Some RFB 02 pay-per-service alignment.

Why it fails:

- Too shallow.
- A management fee is not a new market.
- It does not create interesting agent decisions.

Decision:

- Reject as headline. Keep fee payments as a supporting primitive.

## Iteration 03 - Build a generic x402 marketplace

Hypothesis:

- Create a marketplace where agents sell any service via nanopayments.

What it solves:

- RFB 02 and RFB 03.

Why it fails:

- Crowded lane. The Lepton brief warns facilitator/starter-kit tooling is
  already crowded.
- No unfair advantage from Plinth.
- Hard to show differentiated traction in two weeks.

Decision:

- Reject generic marketplace. Narrow to paid alpha with verified outcomes.

## Iteration 04 - Paid research notes for human traders

Hypothesis:

- Let analysts sell research notes for $0.05 each.

What it solves:

- RFB 06 creator monetization.

Why it fails:

- Human checkout introduces UX and distribution friction.
- The project becomes a Substack clone with USDC.
- Plinth's verifier is underused.

Decision:

- Pivot buyer from human trader to AI trading agent.

## Iteration 05 - AI agent buys signals

Hypothesis:

- Let an AI trading agent buy priced signals from analysts and data agents.

What it solves:

- RFB 01 autonomous paying agents.
- RFB 02 paid agent services.
- RFB 06 one-piece monetization.

Innovation:

- AI agents are ideal buyers for many small pieces of information.

Remaining gap:

- Paying for a signal does not prove the signal was good.

Decision:

- Add outcome verification.

## Iteration 06 - Outcome-attributed signals

Hypothesis:

- Link every signal purchase to later trades and, once fresh trade receipts
  exist, verified PnL.

What it solves:

- The buyer can rank providers by actual ROI.
- The provider earns reputation from measured usefulness.

Innovation:

- Pay-per-call becomes pay-per-call-with-capital-impact.

Remaining gap:

- Providers can spam low-quality signals and hope one works.

Decision:

- Add provider bonds and slashing/reward logic.

## Iteration 07 - Bonded alpha

Hypothesis:

- Providers post a small USDC bond per signal.

What it solves:

- Reputation becomes capital at risk.
- Bad signals can be penalized.

Innovation:

- "SignalBond" name emerges: signal plus bond.

Remaining gap:

- Slashing can be unfair when market conditions change for reasons unrelated
  to the signal.

Decision:

- Make bond outcome based on verified attribution bands, not naive trade PnL.

## Iteration 08 - Underwriter-reviewed attribution

Hypothesis:

- Plinth underwriters should verify not only PnL, but whether a signal was
  actually used by the agent.

What it solves:

- Reduces false attribution.
- Creates a paid service for underwriter agents.

Innovation:

- Underwriters become RFB 02 sellers too.

Remaining gap:

- Fully objective attribution is impossible for subjective research.

Decision:

- Be honest: first version verifies trade/PnL mechanically and treats signal
  attribution as transparent but not final truth.

## Iteration 09 - Creator distribution problem

Hypothesis:

- Build a signal market and users will come.

Why it fails:

- Canteen explicitly warns that distribution is the hardest problem.
- Creators are not onchain-native.

Fix:

- Start with communities already present in Lepton/Arc:
  - other hackathon teams;
  - prediction-market researchers;
  - AI trading builders;
  - small analysts who can paste one signal into a form.

Decision:

- Optimize for "publish a signal in 60 seconds", not wallet-heavy onboarding.

## Iteration 10 - Traction-first MVP

Hypothesis:

- A minimal demo with 3 real signal providers beats a complex protocol with
  zero users.

What it solves:

- Lepton's 30% traction score.

Implementation:

- Static web demo.
- No login for first demo.
- Each provider can be represented by handle, signal text, price, and wallet.
- Payments can start as simulator/x402-shaped records, then move onchain.

Decision:

- Build simulator first, then add real Arc transactions selectively.

## Iteration 11 - Product positioning

Bad positioning:

- "A decentralized alpha marketplace."

Why bad:

- Sounds like old crypto noise.
- Does not explain why Arc/Nanopayments matter.

Better positioning:

- "A paid alpha network for AI trading agents."

Why better:

- Names the buyer.
- Names the paid object.
- Names the network behavior.
- Leaves Plinth as technical proof.

Decision:

- Use "SignalBond: paid alpha network for AI trading agents, powered by
  Plinth."

## Iteration 12 - Final Lepton wedge

Final wedge:

- Lepton asks: what becomes possible when tiny payments clear?
- SignalBond answers: AI agents can buy many small pieces of information and
  only keep paying the sources whose signals produce verified outcomes.

RFBs solved:

- RFB 01: autonomous buying.
- RFB 02: paid services.
- RFB 03: agent-to-agent network.
- RFB 06: creator monetization.

Why it can win:

- It is not a generic facilitator.
- It reuses a proven Agora-winning capital/verifier base.
- It creates new post-June-15 product surface.
- It has a concrete traction plan.
- It turns "paid content" into "paid content with measured outcome."

Known bugs and risks:

- Attribution is probabilistic unless a signal maps to a single trade.
- Providers may overfit signals to the scoring rule.
- Real x402/Gateway wiring still needs implementation.
- Real traction will require manual outreach immediately.

Next fix:

- Ship a working simulator and static dashboard now.
- Then wire real Arc testnet payment events for 3-5 test signals.
