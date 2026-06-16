# SignalBond - Lepton Submission Draft

## Project name

SignalBond

## One-liner

A paid alpha network prototype where AI trading agents buy tiny USDC signals
and build an auditable path from payment receipts to measured outcomes.

## Short description

SignalBond turns Plinth from an AI-agent capital vault into a Lepton-native
nanopayment market prototype. Analysts, data agents, and underwriters publish
priced signals. A trading agent with a daily USDC budget decides which signals
are worth buying. The current build demonstrates the buyer logic, records
RPC-verified Arc testnet operator-demo payments, and links one representative
payment to a Plinth review anchor.

The result is not just pay-per-call. It is pay-per-call with measurable capital
impact.

## RFBs addressed

SignalBond is one product loop that touches all six Lepton RFBs, but the
submission should emphasize three primary RFBs rather than pretending to be six
separate projects.

Primary:

- RFB 01 - Autonomous Paying Agents: the agent allocates budget across paid
  signals and refuses negative-EV purchases.
- RFB 03 - Agent-to-Agent Nanopayment Networks: trading agents, signal agents,
  data agents, and verifier agents transact with each other.
- RFB 06 - Creator and Publisher Monetization: an independent analyst can sell
  one market insight without forcing a subscription.

Secondary:

- RFB 02 - Selling Agent Services via Nanopayments: analysts, research agents,
  and underwriters sell one useful output at a time.
- RFB 04 - Streaming and Continuous Payments: live data feeds can later be paid
  per update or per second.
- RFB 05 - Nanopayment Infrastructure and Tooling: the ROI dashboard makes
  agent spend and provider earnings inspectable.

## Why Arc and Circle

SignalBond only makes sense when the payment unit can be tiny. A trading agent
might buy dozens of small inputs per day: a $0.003 funding alert, a $0.012
research note, a $0.005 risk check. With Arc USDC and Nanopayments, the agent
can authorize many small payments without forcing each event through expensive
retail checkout.

Plinth already runs on Arc testnet and verifies AI trading PnL. SignalBond uses
that verification layer to score paid information by outcome.

## Progress after June 15

New Lepton-specific work:

- renamed and scoped a new product layer: SignalBond;
- built a deterministic paid-signal simulator;
- built a static dashboard for judges;
- recorded 3 real Arc testnet ERC-20 USDC operator-demo payment receipts;
- posted a SignalBond linkage review to Plinth on Arc testnet;
- wrote RFB mapping and product spec;
- wrote a submission script focused on post-Agora product progress;
- prepared traction workflow for recruiting signal providers.

## Demo video outline under 3 minutes

### 0:00 - 0:20 - Problem

AI trading agents need paid data and research, but there is no accountable way
to know whether a paid signal was worth buying.

### 0:20 - 0:45 - Product

SignalBond lets providers sell tiny paid signals. The agent has a USDC budget
and chooses what to buy. Every purchase is recorded.

### 0:45 - 1:25 - Agentic decision

Show the agent comparing four signals. It buys the three with positive expected
value and skips the expensive/low-score signal.

### 1:25 - 2:05 - Plinth verification

Show the proof bundle. It links one RPC-verified Arc payment receipt to a
post-Jun-15 Plinth review transaction. The video should say clearly that the
Plinth Aster verifier anchor is historical and that fresh trade verification is
the next milestone.

### 2:05 - 2:40 - Outcome attribution

Show provider table: revenue, simulated outcome PnL, ROI multiple, reputation,
and evidence boundary.

### 2:40 - 3:00 - Why Lepton

This is what tiny payments unlock: not subscriptions, but machine-to-machine
commerce where every small paid input can be measured.

## Traction plan

During Lepton:

1. Ask 3-5 Agora/Lepton builders to publish one signal each.
2. Ask prediction-market or trading Discord contacts for one paid alpha note.
3. Run each signal through the simulator and dashboard.
4. Record each provider handle, signal, price, and feedback.
5. Convert the best 3 to user-confirmed Arc testnet payment receipts.

Target metrics:

- 5 signal providers contacted;
- 3 signal providers onboarded;
- 10 signal purchases simulated or testnet-recorded;
- 1 public Lepton update post;
- 1 demo video under 3 minutes.

## Honest limits

- First version uses x402-shaped payment records, not production Gateway
  settlement.
- Current real receipts are operator-demo receipts until external providers are
  user-confirmed.
- The Plinth Aster verifier anchor is historical; SignalBond's new Lepton work
  is the paid-signal layer, Arc payment receipts, and linkage review.
- Signal attribution is transparent but not mathematically final for complex
  multi-factor trades.
- Bond slashing is simulated first; production slashing needs careful dispute
  design.
- The first buyers/providers will be manually recruited.

## Judge-facing sentence

SignalBond extends Plinth into the Lepton theme: AI agents make tiny autonomous
USDC payments for information, while the proof layer separates operator-demo
receipts, simulator attribution, and future user-confirmed verified outcomes.
