import assert from "node:assert/strict";
import { runLearningLoop } from "./learning-loop.js";

const result = runLearningLoop();

assert.ok(result.changedProviders.length >= 2);

const funding = result.changedProviders.find((item) => item.providerId === "funding-farmer");
assert.ok(funding);
assert.ok(funding.nextScore > funding.priorScore);

const macro = result.changedProviders.find((item) => item.providerId === "macro-mira");
assert.ok(macro);
assert.ok(macro.nextScore > macro.priorScore);

assert.equal(result.before.taskCompleted, true);
assert.equal(result.after.taskCompleted, true);
assert.deepEqual(result.beforePurchases, result.afterPurchases);

console.log("SignalBond learning loop tests passed");

