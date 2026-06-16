# SignalBond - Lepton RFB Fit

## Official brief distilled

Lepton is about the smallest unit of value becoming useful:

- per article
- per listen
- per call
- per second
- settled on Arc in USDC

The hackathon does not reward a generic AI wrapper. It rewards agents and
creator/payment products that produce real payments, real users, and a
credible path to distribution.

The strongest warning from Canteen is distribution: payment rails do not
matter until they reach users. Their creator-economy essay argues that the
right places to start are existing surfaces where events already exist:
play logs, view sessions, RSS items, citation events, donation APIs, or other
public data structures already shaped like payment triggers.

SignalBond applies that lesson to trading intelligence:

- the event surface is a paid signal, research note, data update, or
  underwriter review;
- the buyer is an AI trading agent with a budget;
- the payment is tiny USDC;
- the current measurable outcome is simulator PnL, with Plinth verification as
  the production path.

## Why this is not a Plinth resubmission

Plinth is the capital and verification engine:

- vaults;
- capability-not-custody;
- venue whitelist;
- NAV accounting;
- verifiable PnL;
- underwriter reviews.

SignalBond is a new product layer:

- signal providers publish priced alpha;
- trading agents buy signals autonomously;
- every purchase creates a payment record;
- every signal can be tied to later trades;
- the proof bundle links payment receipts to the Plinth verification pattern;
- the market can rank providers by measured ROI first, then verified ROI once
  fresh trade receipts exist.

The Lepton progress after June 15 should be measured as:

1. new SignalBond code and docs;
2. new demo surface;
3. new traction attempts with real builders or analysts;
4. new payment and signal events, even if testnet-sized;
5. new submission video focused on Lepton, not Agora.

## RFB mapping

Important framing: Lepton explicitly says RFBs are prompts, not tracks. SignalBond
should not claim "six separate track submissions." The stronger claim is:

> SignalBond has one core loop that naturally touches all six RFBs.

Primary RFBs:

- RFB 01 - the buyer agent autonomously allocates a USDC research budget;
- RFB 03 - trading, research, data, and verifier agents form an economic
  network;
- RFB 06 - analysts/creators monetize one paid insight at a time.

Secondary RFBs:

- RFB 02 - provider agents sell per-call research or verification;
- RFB 04 - live data feeds can become continuous payments later;
- RFB 05 - the dashboard is tooling, but not the main product.

This keeps the project focused while still showing breadth.

### RFB 01 - Autonomous Paying Agents

Problem:

> The agent needs premium data, APIs, research, or compute. How does it decide
> what to buy without overspending?

SignalBond answer:

- Each signal has price, provider score, freshness, confidence, and expected
  edge.
- The agent computes expected value after cost.
- The budget engine refuses negative-EV purchases.
- Spend is tracked per day, per provider, per strategy.

Demo proof:

- The simulator shows an agent buying 3 signals and refusing 1.
- The web UI shows total budget used and cost per simulated outcome dollar.

### RFB 02 - Selling Agent Services via Nanopayments

Problem:

> Valuable agent work should be monetized per use, not via subscription.

SignalBond answer:

- Research agents sell one signal at a time.
- Underwriter agents sell one verification review at a time.
- Data agents sell one feed update at a time.
- Providers can expose quality tiers later.

Demo proof:

- Each provider receives a tiny payment in the ledger.
- The UI ranks providers by revenue and measured outcome ROI.

### RFB 03 - Agent-to-Agent Nanopayment Networks

Problem:

> Agents should discover and pay each other for specialized work.

SignalBond answer:

- Trading agent buys from research agent.
- Trading agent buys from data agent.
- Underwriter agent verifies the outcome.
- Signal providers can post a bond against quality.

Demo proof:

- The scenario contains multiple providers and one buyer agent.
- Future version adds provider discovery and negotiated pricing.

### RFB 04 - Streaming and Continuous Payments

Problem:

> Some services are continuous: data feeds, compute, live media.

SignalBond answer:

- SignalBond treats discrete signals and streaming feeds as the same budget
  problem: pay for an event or pay for a rate.
- First implementation is discrete signal purchases.
- Next step is per-update market-data pricing.

Demo proof:

- The data model already includes `sourceType`, allowing `single`, `feed`, and
  `underwriter` sources.

### RFB 05 - Nanopayment Infrastructure and Tooling

Problem:

> Builders need dashboards and tools to manage agent spend and earnings.

SignalBond answer:

- Spend ledger.
- Provider revenue table.
- Signal ROI table.
- Verifier replay.
- Budget utilization metrics.

Demo proof:

- The static dashboard works from a local file and visualizes the full loop.

### RFB 06 - Creator and Publisher Monetization

Problem:

> Creators should monetize one article, photo, song, or piece of work without
> forcing subscriptions.

SignalBond answer:

- A research note becomes a paid signal.
- A market brief becomes a paid signal.
- An analyst can earn from one insight.
- Buyers are AI agents, which are much more natural purchasers of many small
  paid items than humans.

Demo proof:

- Scenario providers include a human analyst, a data agent, and an underwriter.

## Judging strategy

### Agentic sophistication

Do not claim "AI" just because a script runs. Show the agent making choices:

- buy vs skip;
- price vs expected value;
- cache vs fresh purchase;
- provider reputation vs raw confidence;
- budget allocation across sources.

### Traction

This is the hardest part. Required after June 15:

- 3 signal providers or testers;
- 5 to 20 paid signal events on testnet/simulator;
- one Discord post asking other Lepton hackers to publish signals;
- one Arc House/forum post summarizing lessons;
- one feedback table with names/handles, what they tried, and what changed.

### Circle tool usage

Use the Circle/Arc vocabulary explicitly:

- Arc;
- USDC;
- x402-style authorization;
- Nanopayments;
- Agent Wallets where possible;
- Plinth verifier as Arc-native capital accounting.

### Innovation

The key innovation is outcome attribution:

> Lepton has many ways to pay for a call. SignalBond asks whether the paid call
> was worth it after the capital outcome is verified.
