import assert from "node:assert/strict";
import { runRfb01AutonomousBuyer, chooseOptimalPortfolio } from "./rfb01-autonomous-buyer.js";

const result = runRfb01AutonomousBuyer();

assert.equal(result.summary.resourcesDiscovered, 7);
assert.equal(result.summary.resourcesBought, 4);
assert.equal(result.summary.budgetUsdc, 0.05);
assert.equal(result.summary.budgetSpentUsdc, 0.047);
assert.equal(result.summary.remainingBudgetUsdc, 0.003);
assert.equal(result.summary.taskCompleted, true);
assert.equal(result.summary.selectionMethod, "cache-aware budget optimizer");
assert.ok(result.summary.accumulatedNetUtilityUsdc >= result.task.requiredUtility);

const bought = new Set(result.purchases.map((item) => item.resourceId));
assert.ok(bought.has("res-backtest-compute"));
assert.ok(bought.has("res-macro-note"));
assert.ok(bought.has("res-funding-fast"));
assert.ok(bought.has("res-depth-cheap-duplicate"));
assert.equal(bought.has("res-depth-map"), false);

const skipped = new Map(result.skipped.map((item) => [item.resourceId, item.reason]));
assert.equal(skipped.get("res-social-noise"), "provider score below threshold");
assert.match(skipped.get("res-depth-map"), /cache duplicate/);
assert.match(skipped.get("res-funding-cheap-duplicate"), /cache duplicate/);

const greedyTrap = [
  { resourceId: "large", cacheKey: "large", priceUsdc: 0.06, netValueUsdc: 100 },
  { resourceId: "small-a", cacheKey: "small-a", priceUsdc: 0.05, netValueUsdc: 70 },
  { resourceId: "small-b", cacheKey: "small-b", priceUsdc: 0.05, netValueUsdc: 70 }
];
const bestTrap = chooseOptimalPortfolio(greedyTrap, 0.1);
assert.deepEqual(bestTrap.selected.map((item) => item.resourceId).sort(), ["small-a", "small-b"]);
assert.equal(bestTrap.utilityUsdc, 140);

const cacheFallback = [
  { resourceId: "high", cacheKey: "same", priceUsdc: 0.09, netValueUsdc: 100 },
  { resourceId: "fallback", cacheKey: "same", priceUsdc: 0.03, netValueUsdc: 50 },
  { resourceId: "other", cacheKey: "other", priceUsdc: 0.07, netValueUsdc: 80 }
];
const bestFallback = chooseOptimalPortfolio(cacheFallback, 0.1);
assert.deepEqual(bestFallback.selected.map((item) => item.resourceId).sort(), ["fallback", "other"]);

console.log("RFB 01 autonomous buyer tests passed");
