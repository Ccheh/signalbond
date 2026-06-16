import assert from "node:assert/strict";
import { validateLedgers } from "./validate-ledgers.js";

const ledgers = validateLedgers();

assert.equal(ledgers.providerHeaderOk, true);
assert.equal(ledgers.paymentHeaderOk, true);
assert.equal(ledgers.receiptsValid, true);
assert.equal(ledgers.amountsValid, true);
assert.equal(ledgers.invalidPayments, 0);
assert.equal(ledgers.invalidAmounts, 0);
assert.equal(ledgers.unverifiedArcPayments, 0);
assert.equal(ledgers.duplicatePaymentIds, 0);
assert.equal(ledgers.duplicateTxHashes, 0);
assert.equal(ledgers.missingProviders, 0);
assert.ok(ledgers.verifiedArcPayments >= 3);
assert.equal(ledgers.verifiedExternalArcPayments, 0);
assert.equal(ledgers.readyForGrandPrizeReceipts, false);

console.log("SignalBond ledger validation tests passed");
