import assert from "node:assert/strict";
import { runSimulation, verdictFor } from "./signalbond-sim.js";

const result = runSimulation();

assert.equal(result.runId, "lepton-post-june-15-demo-001");
assert.equal(result.totals.signalOffers, 4);
assert.equal(result.totals.signalsBought, 3);
assert.equal(result.totals.signalsSkipped, 1);
assert.equal(result.totals.budgetSpentUsdc, 0.036);
assert.equal(result.totals.remainingBudgetUsdc, 0.014);
assert.equal(result.totals.providerRevenueUsdc, 0.036);
assert.ok(result.totals.outcomePnlUsdc > 0);
assert.equal(result.totals.verificationSource, "simulator");

const skippedIds = new Set(result.skipped.map((item) => item.signalId));
assert.ok(skippedIds.has("sig-social-004"));

const boughtIds = new Set(result.purchases.map((item) => item.signalId));
assert.ok(boughtIds.has("sig-btc-funding-001"));
assert.ok(boughtIds.has("sig-eth-risk-002"));
assert.ok(boughtIds.has("sig-polymarket-003"));

for (const receipt of result.verifications) {
  assert.equal(receipt.verdict, "useful");
  assert.equal(receipt.verificationSource, "simulator");
  assert.ok(receipt.roiMultiple > 1);
  assert.ok(receipt.nextProviderScore > receipt.priorProviderScore);
  assert.equal(receipt.slashUsdc, 0);
}

assert.equal(verdictFor(1, 0.1), "useful");
assert.equal(verdictFor(0.02, 0.1), "neutral");
assert.equal(verdictFor(-0.3, 0.1), "harmful");
assert.equal(verdictFor(-0.15, 0.1), "inconclusive");

console.log("SignalBond simulator tests passed");
