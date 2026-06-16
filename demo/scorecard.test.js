import assert from "node:assert/strict";
import { rubric } from "./scorecard.js";

const result = rubric();

assert.equal(result.weightedScore, 5.5);
assert.ok(result.rawWeightedScore > result.weightedScore);
assert.ok(result.strictCapsApplied.some((item) =>
  item.reason.includes("no user-confirmed external providers")
));
assert.ok(result.strictCapsApplied.some((item) =>
  item.reason.includes("no fresh Plinth-verified outcome receipt")
));
assert.ok(result.evidenceWarnings.some((warning) =>
  warning.includes("operator-demo rows do not count as traction")
));
assert.equal(result.ledgerEvidence.externalProviderRows, 0);
assert.equal(result.ledgerEvidence.verifiedExternalArcPayments, 0);
assert.equal(result.ledgerEvidence.readyForGrandPrizeReceipts, false);
assert.equal(result.sections.innovation.checks.some((check) =>
  check.name === "Has fresh Plinth-verified outcome receipt" && check.pass === false
), true);

console.log("SignalBond strict scorecard tests passed");
