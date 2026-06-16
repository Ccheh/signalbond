import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const scenarioPath = path.join(__dirname, "scenario.json");
const scenario = JSON.parse(fs.readFileSync(scenarioPath, "utf8"));

function round(value, digits = 6) {
  return Number(value.toFixed(digits));
}

function sideDirection(side) {
  if (side === "long") return 1;
  if (side === "short") return -1;
  throw new Error(`unknown side: ${side}`);
}

function providerById(id) {
  const provider = scenario.providers.find((p) => p.id === id);
  if (!provider) throw new Error(`missing provider: ${id}`);
  return provider;
}

function evaluateSignal(signal) {
  const provider = providerById(signal.providerId);
  const grossExpected =
    scenario.agent.capitalAtRiskUsdc *
    (signal.expectedEdgeBps / 10000) *
    signal.confidence;
  const netExpected = grossExpected - signal.priceUsdc;
  const buy =
    netExpected > 0 &&
    provider.score >= scenario.agent.minProviderScore &&
    signal.priceUsdc <= scenario.agent.dailyBudgetUsdc;

  return {
    signalId: signal.id,
    providerId: signal.providerId,
    provider: provider.displayName,
    title: signal.title,
    priceUsdc: signal.priceUsdc,
    providerScore: provider.score,
    confidence: signal.confidence,
    expectedEdgeBps: signal.expectedEdgeBps,
    grossExpectedUsdc: round(grossExpected),
    netExpectedUsdc: round(netExpected),
    decision: buy ? "buy" : "skip",
    reason: buy
      ? "positive EV within budget and provider threshold"
      : provider.score < scenario.agent.minProviderScore
        ? "provider score below threshold"
        : netExpected <= 0
          ? "negative EV after price"
          : "budget constraint"
  };
}

function chooseSignals() {
  const evaluated = scenario.signals.map(evaluateSignal);
  const ranked = [...evaluated].sort((a, b) => b.netExpectedUsdc - a.netExpectedUsdc);
  let remainingBudget = scenario.agent.dailyBudgetUsdc;
  const purchases = [];
  const skipped = [];

  for (const item of ranked) {
    if (item.decision === "buy" && item.priceUsdc <= remainingBudget) {
      purchases.push({
        id: `pay-${String(purchases.length + 1).padStart(3, "0")}`,
        agentId: scenario.agent.id,
        signalId: item.signalId,
        providerId: item.providerId,
        amountUsdc: item.priceUsdc,
        rail: "x402-shaped-nanopayment",
        memo: `unlock:${item.signalId}`
      });
      remainingBudget = round(remainingBudget - item.priceUsdc);
    } else {
      skipped.push({
        signalId: item.signalId,
        reason:
          item.decision === "skip"
            ? item.reason
            : "budget exhausted after higher-ranked purchases"
      });
    }
  }

  return { evaluated, purchases, skipped, remainingBudget: round(remainingBudget) };
}

function tradeFromSignal(signal) {
  const direction = sideDirection(signal.side);
  const priceMove = (signal.exit - signal.entry) / signal.entry;
  const grossPnl = signal.notionalUsdc * priceMove * direction;
  const netPnl = grossPnl - signal.feesUsdc;

  return {
    id: `trade-${signal.id}`,
    signalId: signal.id,
    side: signal.side,
    entry: signal.entry,
    exit: signal.exit,
    notionalUsdc: signal.notionalUsdc,
    feesUsdc: signal.feesUsdc,
    grossPnlUsdc: round(grossPnl),
    outcomePnlUsdc: round(netPnl),
    verificationSource: "simulator"
  };
}

function verdictFor(outcomePnlUsdc, costUsdc) {
  if (outcomePnlUsdc > costUsdc * 5) return "useful";
  if (outcomePnlUsdc >= 0) return "neutral";
  if (outcomePnlUsdc < -costUsdc * 2) return "harmful";
  return "inconclusive";
}

function reputationDelta(verdict, roiMultiple) {
  if (verdict === "useful") return Math.min(8, Math.max(2, roiMultiple / 2));
  if (verdict === "neutral") return 0.5;
  if (verdict === "harmful") return -6;
  return -1;
}

export function runSimulation() {
  const { evaluated, purchases, skipped, remainingBudget } = chooseSignals();
  const purchasedIds = new Set(purchases.map((p) => p.signalId));
  const purchasedSignals = scenario.signals.filter((s) => purchasedIds.has(s.id));
  const trades = purchasedSignals.map(tradeFromSignal);

  const verifications = trades.map((trade) => {
    const signal = scenario.signals.find((s) => s.id === trade.signalId);
    const purchase = purchases.find((p) => p.signalId === trade.signalId);
    const provider = providerById(signal.providerId);
    const roiMultiple = purchase.amountUsdc === 0 ? 0 : trade.outcomePnlUsdc / purchase.amountUsdc;
    const verdict = verdictFor(trade.outcomePnlUsdc, purchase.amountUsdc);
    const delta = reputationDelta(verdict, roiMultiple);
    const nextScore = Math.max(0, Math.min(100, provider.score + delta));
    const slashUsdc = verdict === "harmful" ? Math.min(signal.bondUsdc * 0.1, signal.bondUsdc) : 0;

    return {
      signalId: signal.id,
      providerId: provider.id,
      provider: provider.displayName,
      signalCostUsdc: purchase.amountUsdc,
      outcomePnlUsdc: trade.outcomePnlUsdc,
      verificationSource: trade.verificationSource,
      roiMultiple: round(roiMultiple, 3),
      verdict,
      priorProviderScore: provider.score,
      nextProviderScore: round(nextScore, 2),
      bondUsdc: signal.bondUsdc,
      slashUsdc: round(slashUsdc)
    };
  });

  const providerRevenue = new Map();
  for (const purchase of purchases) {
    providerRevenue.set(
      purchase.providerId,
      round((providerRevenue.get(purchase.providerId) || 0) + purchase.amountUsdc)
    );
  }

  const totals = {
    signalOffers: scenario.signals.length,
    signalsBought: purchases.length,
    signalsSkipped: skipped.length,
    budgetUsdc: scenario.agent.dailyBudgetUsdc,
    budgetSpentUsdc: round(purchases.reduce((sum, p) => sum + p.amountUsdc, 0)),
    remainingBudgetUsdc: remainingBudget,
    outcomePnlUsdc: round(trades.reduce((sum, t) => sum + t.outcomePnlUsdc, 0)),
    verificationSource: "simulator",
    providerRevenueUsdc: round([...providerRevenue.values()].reduce((sum, value) => sum + value, 0))
  };

  return {
    runId: scenario.runId,
    agent: scenario.agent,
    evaluated,
    purchases,
    skipped,
    trades,
    verifications,
    totals
  };
}

function printHuman(result) {
  console.log(`SignalBond demo: ${result.runId}`);
  console.log(`Agent: ${result.agent.displayName}`);
  console.log("");
  console.log("Decisions:");
  for (const item of result.evaluated) {
    console.log(
      `- ${item.decision.toUpperCase()} ${item.signalId} from ${item.provider}: ` +
        `$${item.priceUsdc} cost, net EV $${item.netExpectedUsdc} (${item.reason})`
    );
  }
  console.log("");
  console.log("Payments:");
  for (const payment of result.purchases) {
    const provider = providerById(payment.providerId);
    console.log(`- ${payment.id}: ${result.agent.id} paid ${provider.displayName} $${payment.amountUsdc}`);
  }
  console.log("");
  console.log("Simulated outcomes:");
  for (const receipt of result.verifications) {
    console.log(
      `- ${receipt.provider}: PnL $${receipt.outcomePnlUsdc}, ` +
        `ROI ${receipt.roiMultiple}x, verdict ${receipt.verdict}, ` +
        `score ${receipt.priorProviderScore} -> ${receipt.nextProviderScore}`
    );
  }
  console.log("");
  console.log("Totals:");
  console.log(JSON.stringify(result.totals, null, 2));
}

const result = runSimulation();
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHuman(result);
  }
}

export { scenario, evaluateSignal, tradeFromSignal, verdictFor };
