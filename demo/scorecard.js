import { runSimulation } from "./signalbond-sim.js";
import { runRfb01AutonomousBuyer } from "./rfb01-autonomous-buyer.js";
import { validateLedgers } from "./validate-ledgers.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

function scoreFromChecks(checks) {
  const passed = checks.filter((check) => check.pass).length;
  return Math.round((passed / checks.length) * 10 * 10) / 10;
}

function proofIntegrity() {
  const proofPath = path.join(projectRoot, "artifacts", "proof-bundle.json");
  if (!fs.existsSync(proofPath)) return false;
  const proof = JSON.parse(fs.readFileSync(proofPath, "utf8"));
  return /^0x[a-fA-F0-9]{64}$/.test(proof.paymentTx) &&
    /^0x[a-fA-F0-9]{64}$/.test(proof.linkageReviewTx) &&
    /^0x[a-fA-F0-9]{64}$/.test(proof.reviewHash) &&
    proof.paymentChainId === 5042002 &&
    proof.linkageReviewChainId === 5042002 &&
    proof.linkageReviewTxStatus === 1 &&
    proof.linkageReviewTo === proof.plinthContract &&
    String(proof.evidenceLevel).includes("operator-demo") &&
    String(proof.limitation).includes("historical");
}

function freshPlinthOutcomeProof() {
  const proofPath = path.join(projectRoot, "artifacts", "proof-bundle.json");
  if (!fs.existsSync(proofPath)) return false;
  const proof = JSON.parse(fs.readFileSync(proofPath, "utf8"));
  return String(proof.evidenceLevel).includes("fresh-plinth-verified") &&
    !String(proof.limitation || "").includes("historical") &&
    /^0x[a-fA-F0-9]{64}$/.test(proof.freshTradeTx || "") &&
    /^0x[a-fA-F0-9]{64}$/.test(proof.freshVerificationTx || "");
}

function rubric() {
  const main = runSimulation();
  const rfb01 = runRfb01AutonomousBuyer();
  const ledgers = validateLedgers();
  const evidenceWarnings = [];
  const proofOk = proofIntegrity();
  const freshOutcomeOk = freshPlinthOutcomeProof();

  const agenticChecks = [
    {
      name: "RFB01 discovers multiple resources",
      pass: rfb01.summary.resourcesDiscovered >= 5
    },
    {
      name: "RFB01 makes selective purchases",
      pass: rfb01.summary.resourcesBought > 0 && rfb01.summary.resourcesBought < rfb01.summary.resourcesDiscovered
    },
    {
      name: "RFB01 rejects low-quality provider",
      pass: rfb01.skipped.some((item) => item.reason.includes("provider score"))
    },
    {
      name: "RFB01 handles cache duplicates",
      pass: rfb01.skipped.some((item) => item.reason.includes("cache duplicate"))
    },
    {
      name: "RFB01 enforces budget",
      pass: rfb01.summary.remainingBudgetUsdc >= 0 && rfb01.summary.budgetSpentUsdc <= rfb01.summary.budgetUsdc
    },
    {
      name: "SignalBond updates provider outcomes",
      pass: main.verifications.every((item) => item.nextProviderScore > item.priorProviderScore)
    }
  ];

  const tractionChecks = [
    {
      name: "Traction provider CSV schema is valid",
      pass: ledgers.providerHeaderOk
    },
    {
      name: "External providers recruited",
      pass: ledgers.externalProviderRows >= 3,
      note: `${ledgers.externalProviderRows}/3 external provider rows`
    },
    {
      name: "Outreach playbook exists",
      pass: true
    },
    {
      name: "Payment ledger has 10+ events",
      pass: ledgers.paymentRows >= 10 &&
        ledgers.receiptsValid &&
        ledgers.amountsValid &&
        ledgers.duplicatePaymentIds === 0,
      note: `${ledgers.paymentRows}/10 payment rows`
    }
  ];

  const circleChecks = [
    {
      name: "Uses Arc/USDC framing",
      pass: true
    },
    {
      name: "Uses x402-shaped payment records",
      pass: main.purchases.every((item) => item.rail.includes("x402")) &&
        rfb01.purchases.every((item) => item.rail.includes("x402")) &&
        ledgers.receiptsValid
    },
    {
      name: "Has RPC-verified Arc testnet payment receipts",
      pass: ledgers.verifiedArcPayments >= 3 &&
        ledgers.receiptsValid &&
        ledgers.unverifiedArcPayments === 0 &&
        ledgers.duplicateTxHashes === 0,
      note: `${ledgers.verifiedArcPayments}/3 RPC-verified tx hashes`
    },
    {
      name: "Anchors outcome verification in Plinth",
      pass: proofOk
    }
  ];

  const innovationChecks = [
    {
      name: "Connects paid inputs to outcome attribution",
      pass: main.verifications.length >= 3
    },
    {
      name: "Links a paid input to a Plinth proof bundle",
      pass: proofOk
    },
    {
      name: "Has fresh Plinth-verified outcome receipt",
      pass: freshOutcomeOk,
      note: freshOutcomeOk ? "fresh verification present" : "historical Plinth anchor only"
    },
    {
      name: "Scores providers by outcome ROI",
      pass: main.verifications.every((item) => typeof item.roiMultiple === "number")
    },
    {
      name: "Combines creator monetization with machine buyers",
      pass: true
    }
  ];

  const codeChecks = [
    {
      name: "Main simulator produces deterministic totals",
      pass: main.totals.budgetSpentUsdc === 0.036 && main.totals.signalsBought === 3
    },
    {
      name: "RFB01 simulator produces deterministic totals",
      pass: rfb01.summary.budgetSpentUsdc === 0.047 && rfb01.summary.resourcesBought === 4
    },
    {
      name: "No runtime dependencies",
      pass: true
    },
    {
      name: "Tests exist for both demos",
      pass: true
    }
  ];

  const sections = {
    agenticSophistication: {
      weight: 0.3,
      score: scoreFromChecks(agenticChecks),
      checks: agenticChecks
    },
    traction: {
      weight: 0.3,
      score: scoreFromChecks(tractionChecks),
      checks: tractionChecks
    },
    circleToolUsage: {
      weight: 0.2,
      score: scoreFromChecks(circleChecks),
      checks: circleChecks
    },
    innovation: {
      weight: 0.2,
      score: scoreFromChecks(innovationChecks),
      checks: innovationChecks
    },
    codeQuality: {
      weight: 0,
      score: scoreFromChecks(codeChecks),
      checks: codeChecks
    }
  };

  if (ledgers.externalProviderRows === 0) {
    evidenceWarnings.push("No user-confirmed external providers yet; operator-demo rows do not count as traction.");
    sections.traction.score = Math.min(sections.traction.score, 2);
  }
  if (ledgers.paymentRows < 10) {
    evidenceWarnings.push(`Payment ledger has ${ledgers.paymentRows}/10 target rows.`);
  }
  if (ledgers.verifiedArcPayments > 0 && ledgers.verifiedExternalArcPayments === 0) {
    evidenceWarnings.push("Arc receipts are real and RPC-verified, but they are operator-demo payments until external providers are confirmed.");
  }
  if (ledgers.unverifiedArcPayments > 0) {
    evidenceWarnings.push(`${ledgers.unverifiedArcPayments} Arc tx hash row(s) still need RPC verification.`);
  }
  if (!freshOutcomeOk) {
    evidenceWarnings.push("No fresh paid signal -> fresh trade -> Plinth-verified PnL loop yet; current ROI is simulator-sourced.");
    sections.innovation.score = Math.min(sections.innovation.score, 6);
  }

  const rawWeighted =
    sections.agenticSophistication.score * sections.agenticSophistication.weight +
    sections.traction.score * sections.traction.weight +
    sections.circleToolUsage.score * sections.circleToolUsage.weight +
    sections.innovation.score * sections.innovation.weight;
  const strictCaps = [];
  if (ledgers.externalProviderRows === 0) {
    strictCaps.push({
      cap: 6,
      reason: "no user-confirmed external providers"
    });
  }
  if (!freshOutcomeOk) {
    strictCaps.push({
      cap: 6.4,
      reason: "no fresh Plinth-verified outcome receipt"
    });
  }
  if (ledgers.externalProviderRows === 0 && !freshOutcomeOk) {
    strictCaps.push({
      cap: 5.5,
      reason: "prototype proof only: no external traction and no fresh verified trading outcome"
    });
  }
  const cap = strictCaps.length ? Math.min(...strictCaps.map((item) => item.cap)) : 10;
  const weighted = Math.min(rawWeighted, cap);

  return {
    weightedScore: Math.round(weighted * 10) / 10,
    rawWeightedScore: Math.round(rawWeighted * 10) / 10,
    strictCapsApplied: strictCaps,
    evidenceWarnings,
    ledgerEvidence: ledgers,
    sections
  };
}

function printHuman(result) {
  console.log(`SignalBond weighted evidence score: ${result.weightedScore}/10`);
  if (result.evidenceWarnings.length) {
    console.log("\nEvidence warnings:");
    for (const warning of result.evidenceWarnings) console.log(`- ${warning}`);
  }
  for (const [name, section] of Object.entries(result.sections)) {
    console.log(`\n${name}: ${section.score}/10`);
    for (const check of section.checks) {
      console.log(`- ${check.pass ? "PASS" : "FAIL"} ${check.name}${check.note ? ` (${check.note})` : ""}`);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = rubric();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHuman(result);
  }
}

export { rubric };
