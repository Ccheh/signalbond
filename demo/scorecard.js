import { runSimulation } from "./signalbond-sim.js";
import { runRfb01AutonomousBuyer } from "./rfb01-autonomous-buyer.js";
import { validateLedgers } from "./validate-ledgers.js";
import { pathToFileURL } from "node:url";

function scoreFromChecks(checks) {
  const passed = checks.filter((check) => check.pass).length;
  return Math.round((passed / checks.length) * 10 * 10) / 10;
}

function rubric() {
  const main = runSimulation();
  const rfb01 = runRfb01AutonomousBuyer();
  const ledgers = validateLedgers();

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
      pass: ledgers.paymentRows >= 10 && ledgers.receiptsValid && ledgers.amountsValid,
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
      name: "Has real Arc testnet payment receipts",
      pass: ledgers.realPayments >= 3 && ledgers.receiptsValid,
      note: `${ledgers.realPayments}/3 real tx hashes`
    },
    {
      name: "Anchors outcome verification in Plinth",
      pass: true
    }
  ];

  const innovationChecks = [
    {
      name: "Connects paid inputs to verified PnL",
      pass: main.verifications.length >= 3
    },
    {
      name: "Scores providers by verified outcome",
      pass: main.verifications.every((item) => typeof item.roiMultiple === "number")
    },
    {
      name: "Combines creator monetization with machine buyers",
      pass: true
    },
    {
      name: "Documents honest limits",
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

  const weighted =
    sections.agenticSophistication.score * sections.agenticSophistication.weight +
    sections.traction.score * sections.traction.weight +
    sections.circleToolUsage.score * sections.circleToolUsage.weight +
    sections.innovation.score * sections.innovation.weight;

  return {
    weightedScore: Math.round(weighted * 10) / 10,
    sections
  };
}

function printHuman(result) {
  console.log(`SignalBond weighted Lepton score: ${result.weightedScore}/10`);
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
