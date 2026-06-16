import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runSimulation } from "./signalbond-sim.js";
import { runRfb01AutonomousBuyer } from "./rfb01-autonomous-buyer.js";
import { rubric } from "./scorecard.js";
import { validateLedgers } from "./validate-ledgers.js";
import { runLearningLoop } from "./learning-loop.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const artifactDir = path.join(projectRoot, "artifacts");

fs.mkdirSync(artifactDir, { recursive: true });

const main = runSimulation();
const rfb01 = runRfb01AutonomousBuyer();
const scorecard = rubric();
const ledgers = validateLedgers();
const learning = runLearningLoop();

function writeJson(name, value) {
  fs.writeFileSync(path.join(artifactDir, name), `${JSON.stringify(value, null, 2)}\n`);
}

writeJson("signalbond-result.json", main);
writeJson("rfb01-result.json", rfb01);
writeJson("scorecard.json", scorecard);
writeJson("ledger-validation.json", ledgers);
writeJson("learning-loop.json", learning);

const summary = `# SignalBond Demo Artifacts

Generated from the deterministic local demos.

## Main SignalBond loop

- Signals offered: ${main.totals.signalOffers}
- Signals bought: ${main.totals.signalsBought}
- Budget spent: ${main.totals.budgetSpentUsdc} USDC
- Verified PnL: ${main.totals.verifiedPnlUsdc} USDC
- Provider revenue: ${main.totals.providerRevenueUsdc} USDC

## RFB01 autonomous buyer

- Resources discovered: ${rfb01.summary.resourcesDiscovered}
- Resources bought: ${rfb01.summary.resourcesBought}
- Resources skipped: ${rfb01.summary.resourcesSkipped}
- Budget spent: ${rfb01.summary.budgetSpentUsdc} USDC
- Remaining budget: ${rfb01.summary.remainingBudgetUsdc} USDC
- Task completed: ${rfb01.summary.taskCompleted}

## Lepton scorecard

- Weighted score: ${scorecard.weightedScore}/10
- Agentic sophistication: ${scorecard.sections.agenticSophistication.score}/10
- Traction: ${scorecard.sections.traction.score}/10
- Circle tool usage: ${scorecard.sections.circleToolUsage.score}/10
- Innovation: ${scorecard.sections.innovation.score}/10
- Code quality: ${scorecard.sections.codeQuality.score}/10

## Ledger status

- External provider rows: ${ledgers.externalProviderRows}
- Payment rows: ${ledgers.paymentRows}
- Real Arc tx hashes: ${ledgers.realPayments}

## Learning loop

- Providers updated from verified outcomes: ${learning.changedProviders.length}
- Before purchases: ${learning.beforePurchases.join(", ")}
- After purchases: ${learning.afterPurchases.join(", ")}

Honest limit: simulator artifacts are not traction by themselves. They are the
repeatable evidence package judges can run locally while real provider/payment
rows are collected.
`;

fs.writeFileSync(path.join(artifactDir, "summary.md"), summary);

console.log(`Artifacts written to ${artifactDir}`);
