import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const proofPath = path.join(projectRoot, "artifacts", "proof-bundle.json");

assert.equal(fs.existsSync(proofPath), true);

const proof = JSON.parse(fs.readFileSync(proofPath, "utf8"));
const reviewPath = path.join(projectRoot, proof.reviewFile);
const review = fs.readFileSync(reviewPath, "utf8");
const payments = fs.readFileSync(path.join(projectRoot, "traction", "payments.csv"), "utf8");
const hash = spawnSync("cast", ["keccak", review], {
  cwd: projectRoot,
  encoding: "utf8",
  windowsHide: true
});

assert.match(proof.paymentTx, /^0x[a-fA-F0-9]{64}$/);
assert.match(proof.linkageReviewTx, /^0x[a-fA-F0-9]{64}$/);
assert.match(proof.reviewHash, /^0x[a-fA-F0-9]{64}$/);
assert.equal(proof.paymentChainId, 5042002);
assert.match(proof.buyerWallet, /^0x[a-fA-F0-9]{40}$/);
assert.equal(proof.linkageReviewChainId, 5042002);
assert.equal(proof.linkageReviewTxStatus, 1);
assert.equal(proof.linkageReviewTo, proof.plinthContract);
assert.equal(proof.evidenceLevel, "operator-demo-with-real-arc-receipts");
assert.match(proof.limitation, /historical/);
assert.equal(hash.status, 0);
assert.equal(hash.stdout.trim(), proof.reviewHash);
assert.match(review, new RegExp(proof.paymentTx));
assert.match(review, new RegExp(proof.signalId));
assert.match(review, /does not count operator-demo rows as external user traction/i);
assert.match(payments, new RegExp(proof.paymentId));
assert.match(payments, new RegExp(proof.paymentTx));
assert.match(payments.toLowerCase(), new RegExp(proof.buyerWallet.toLowerCase()));

console.log("SignalBond proof bundle tests passed");
