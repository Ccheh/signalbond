import assert from "node:assert/strict";
import { validateLedgers } from "./validate-ledgers.js";

const ledgers = validateLedgers();

assert.equal(ledgers.providerHeaderOk, true);
assert.equal(ledgers.paymentHeaderOk, true);
assert.equal(ledgers.receiptsValid, true);
assert.equal(ledgers.amountsValid, true);
assert.equal(ledgers.invalidPayments, 0);
assert.equal(ledgers.invalidAmounts, 0);

console.log("SignalBond ledger validation tests passed");

