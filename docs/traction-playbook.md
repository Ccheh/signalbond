# SignalBond Traction Playbook

Lepton is unusually explicit: real users, real payments, and real volume matter.
This playbook is for getting credible traction after June 15.

## Target users

### 1. Lepton builders

Why:

- They already understand Arc and Canteen.
- They need something to demo.
- They can publish one signal quickly.

Ask:

- "Give me one paid signal your agent would sell or buy."

### 2. Prediction-market researchers

Why:

- They understand alpha as discrete claims.
- The user already has Polymarket research background.

Ask:

- "Write one market note you would price at $0.01 to $0.05 for an AI agent."

### 3. AI trading builders

Why:

- They are natural buyers.
- Their agents need research, data, and verification.

Ask:

- "Would your agent buy this signal under a $1/day budget?"

### 4. Underwriter/reviewer agents

Why:

- Plinth already has underwriter logic.
- Reviews themselves can be paid services.

Ask:

- "Can your agent verify or critique one trade receipt?"

## Discord intro post

```text
Hey Lepton builders - I am building SignalBond, a paid alpha network for AI trading agents.

The idea: instead of forcing creators/analysts into subscriptions, an AI trading agent can pay tiny USDC amounts for one signal, one data update, or one underwriter review. The current demo shows the payment and attribution loop; the production path uses Plinth to verify whether that paid input helped vault PnL.

I am looking for 3-5 people to publish one test signal:
- title
- 1-2 sentence thesis
- price, e.g. 0.005 to 0.05 USDC
- confidence / expected edge
- optional wallet or handle

I will run it through the SignalBond demo and credit your handle in the Lepton traction table. DM me if you want to be a provider or buyer.
```

## DM to a potential signal provider

```text
Hey [name], I am testing a Lepton project called SignalBond.

It lets AI trading agents buy tiny paid signals, then uses Plinth to verify whether those signals produced real capital outcomes.

Could you give me one test signal that an AI trading agent might pay $0.005-$0.05 for? It can be a market note, risk warning, data observation, or research angle. I will credit your handle in the demo traction table.
```

## DM to a potential buyer/tester

```text
Hey [name], quick ask for Lepton feedback.

If your agent had a $1/day research budget, would it buy any of these signals? I am trying to test whether the buying policy is realistic: price, provider score, confidence, expected edge.

I only need 5 minutes of feedback and will credit your handle in the project traction table.
```

## Traction table schema

Create `traction/providers.csv`:

```csv
date,handle,role,signal_title,price_usdc,status,evidence_type,evidence_url,wallet,consent_to_credit,verified_at,evidence_note,feedback,change_made
2026-06-16,@example,provider,BTC funding inversion,0.012,contacted,user-confirmed,https://example.com,0x...,true,2026-06-16T00:00:00.000Z,"DM proof retained privately","price felt reasonable","added provider score threshold"
```

Create `traction/payments.csv`:

```csv
date,payment_id,buyer,buyer_wallet,provider,provider_wallet,signal_id,amount_usdc,rail,receipt_type,tx_hash_or_simulated,explorer_url,chain_id,block_number,tx_status,from_address,to_address,token_address,amount_atomic,decimals,verified_at,verification_method
2026-06-16,pay-001,plinth-agent-5,0x...,@example,0x...,sig-btc-funding-001,0.012,arc-testnet-usdc-transfer,arc-testnet,0x...,https://testnet.arcscan.app/tx/0x...,5042002,123,1,0x...,0x...,0x3600000000000000000000000000000000000000,12000,6,2026-06-16T00:00:00.000Z,arc-rpc-usdc-transfer-log
```

Use the helper to avoid malformed CSV rows:

```bash
node demo/add-traction.js provider --handle @example --role provider --signal "BTC funding inversion" --price 0.012 --evidence user-confirmed --url https://example.com --wallet 0x... --consent true --verified 2026-06-16T00:00:00.000Z --feedback "price felt reasonable" --change "added provider score threshold"

node demo/add-traction.js payment --payment pay-001 --buyer plinth-agent-5 --provider @example --wallet 0x... --signal sig-btc-funding-001 --amount 0.012 --rail simulator --receipt-type simulated --receipt simulated

npm run ledger:verify-receipts
node demo/validate-ledgers.js
```

For real Arc testnet rows, replace `--receipt simulated` with the actual
transaction hash, then run `npm run ledger:verify-receipts`. A tx hash alone is
not enough; only rows with RPC proof fields count as verified Arc receipts.

## What counts as traction

Strong:

- real person publishes a signal;
- real person tests the dashboard;
- real Arc testnet payment maps to a signal;
- real feedback changes the product;
- real provider asks for a different field or pricing model.

Weak:

- self-generated fake users;
- only screenshots;
- only contract deploys;
- no one outside the builder has touched it.

## Minimum Lepton traction target

By submission:

- 3 external handles in `providers.csv`;
- 5 external or semi-external signal offers;
- 10 total simulated or testnet payment events;
- 3 RPC-verified Arc testnet receipts;
- 3 real feedback quotes;
- 1 Arc/Canteen Discord post;
- 1 product change made because of feedback.
