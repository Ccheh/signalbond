import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const marketPath = path.join(__dirname, "rfb01-resource-market.json");
const defaultMarket = JSON.parse(fs.readFileSync(marketPath, "utf8"));

function round(value, digits = 6) {
  return Number(value.toFixed(digits));
}

function providerById(id, currentMarket = defaultMarket) {
  const provider = currentMarket.providers.find((p) => p.id === id);
  if (!provider) throw new Error(`missing provider: ${id}`);
  return provider;
}

function utilityFor(resource, currentMarket = defaultMarket) {
  const task = currentMarket.task;
  const provider = providerById(resource.providerId, currentMarket);
  const baseValue =
    task.capitalAtRiskUsdc *
    (resource.expectedEdgeBps / 10000) *
    resource.confidence *
    (provider.score / 100);
  const latencyPenalty = Math.min(resource.latencyMs / 1000, 5) * 0.001;
  const stalePenalty = Math.min(resource.freshnessSec / 600, 1) * 0.02;
  return {
    baseValueUsdc: round(baseValue),
    netValueUsdc: round(baseValue - resource.priceUsdc - latencyPenalty - stalePenalty),
    latencyPenaltyUsdc: round(latencyPenalty),
    stalePenaltyUsdc: round(stalePenalty)
  };
}

function evaluateResource(resource, currentMarket = defaultMarket) {
  const provider = providerById(resource.providerId, currentMarket);
  const utility = utilityFor(resource, currentMarket);
  const task = currentMarket.task;

  let decision = "candidate";
  let reason = "eligible";

  if (provider.score < task.minProviderScore) {
    decision = "reject";
    reason = "provider score below threshold";
  } else if (resource.priceUsdc > task.maxSinglePurchaseUsdc) {
    decision = "reject";
    reason = "single purchase exceeds max policy";
  } else if (utility.netValueUsdc <= 0) {
    decision = "reject";
    reason = "negative EV after price and penalties";
  }

  return {
    resourceId: resource.id,
    providerId: provider.id,
    provider: provider.displayName,
    resourceType: resource.resourceType,
    title: resource.title,
    cacheKey: resource.cacheKey,
    priceUsdc: resource.priceUsdc,
    providerScore: provider.score,
    confidence: resource.confidence,
    expectedEdgeBps: resource.expectedEdgeBps,
    ...utility,
    decision,
    reason
  };
}

function chooseOptimalPortfolio(candidates, budgetUsdc) {
  const groups = new Map();
  for (const item of candidates) {
    const key = item.cacheKey || item.resourceId;
    const group = groups.get(key) || [];
    group.push(item);
    groups.set(key, group);
  }

  const grouped = [...groups.values()];
  let best = {
    selected: [],
    costUsdc: 0,
    utilityUsdc: 0
  };

  function betterThanBest(candidate) {
    if (candidate.costUsdc > budgetUsdc + 1e-12) return false;
    if (candidate.utilityUsdc > best.utilityUsdc + 1e-12) return true;
    if (Math.abs(candidate.utilityUsdc - best.utilityUsdc) <= 1e-12) {
      if (candidate.selected.length > best.selected.length) return true;
      if (candidate.selected.length === best.selected.length && candidate.costUsdc < best.costUsdc) return true;
    }
    return false;
  }

  function walk(index, selected, costUsdc, utilityUsdc) {
    if (index === grouped.length) {
      const candidate = {
        selected,
        costUsdc: round(costUsdc),
        utilityUsdc: round(utilityUsdc)
      };
      if (betterThanBest(candidate)) best = candidate;
      return;
    }

    walk(index + 1, selected, costUsdc, utilityUsdc);
    for (const item of grouped[index]) {
      walk(
        index + 1,
        [...selected, item],
        costUsdc + item.priceUsdc,
        utilityUsdc + item.netValueUsdc
      );
    }
  }

  walk(0, [], 0, 0);
  return best;
}

export function runRfb01AutonomousBuyer(currentMarket = defaultMarket) {
  const evaluations = currentMarket.resources.map((resource) => evaluateResource(resource, currentMarket));
  const rejected = evaluations
    .filter((item) => item.decision === "reject")
    .map((item) => ({ resourceId: item.resourceId, reason: item.reason }));

  const candidates = evaluations.filter((item) => item.decision === "candidate");
  const ranked = [...candidates].sort((a, b) => b.netValueUsdc - a.netValueUsdc);
  const optimal = chooseOptimalPortfolio(candidates, currentMarket.task.dailyBudgetUsdc);
  const selectedIds = new Set(optimal.selected.map((item) => item.resourceId));
  const selectedResources = optimal.selected.sort((a, b) => b.netValueUsdc - a.netValueUsdc);
  const selectedByCache = new Map(selectedResources.map((item) => [item.cacheKey, item]));
  const remainingBudget = round(currentMarket.task.dailyBudgetUsdc - optimal.costUsdc);

  const purchases = selectedResources.map((item, index) => ({
    id: `rfb01-pay-${String(index + 1).padStart(3, "0")}`,
    resourceId: item.resourceId,
    providerId: item.providerId,
    provider: item.provider,
    amountUsdc: item.priceUsdc,
    rail: "x402-shaped-nanopayment",
    memo: `resource:${item.resourceId}`
  }));

  const optimizerSkips = candidates
    .filter((item) => !selectedIds.has(item.resourceId))
    .map((item) => {
      const selectedSameCache = selectedByCache.get(item.cacheKey);
      if (selectedSameCache) {
        return {
          resourceId: item.resourceId,
          reason: `cache duplicate; selected ${selectedSameCache.resourceId} in optimal portfolio`
        };
      }
      if (item.priceUsdc > remainingBudget) {
        return {
          resourceId: item.resourceId,
          reason: "budget optimizer skipped; not enough remaining budget after higher-utility resources"
        };
      }
      return {
        resourceId: item.resourceId,
        reason: "budget optimizer skipped; lower total utility than selected portfolio"
      };
    });

  const taskCompleted = optimal.utilityUsdc >= currentMarket.task.requiredUtility;

  return {
    task: currentMarket.task,
    evaluations,
    ranked,
    purchases,
    selectedResources,
    skipped: [...rejected, ...optimizerSkips],
    summary: {
      resourcesDiscovered: currentMarket.resources.length,
      candidatesAfterPolicy: candidates.length,
      resourcesBought: purchases.length,
      resourcesSkipped: currentMarket.resources.length - purchases.length,
      budgetUsdc: currentMarket.task.dailyBudgetUsdc,
      budgetSpentUsdc: round(purchases.reduce((sum, item) => sum + item.amountUsdc, 0)),
      remainingBudgetUsdc: remainingBudget,
      averagePaymentUsdc: purchases.length
        ? round(purchases.reduce((sum, item) => sum + item.amountUsdc, 0) / purchases.length)
        : 0,
      accumulatedNetUtilityUsdc: optimal.utilityUsdc,
      selectionMethod: "cache-aware budget optimizer",
      taskCompleted
    }
  };
}

function printHuman(result) {
  console.log(`RFB 01 autonomous buyer: ${result.task.id}`);
  console.log(result.task.description);
  console.log("");
  console.log("Resource decisions:");
  for (const item of result.evaluations) {
    console.log(
      `- ${item.decision.toUpperCase()} ${item.resourceId} (${item.provider}): ` +
        `$${item.priceUsdc}, net value $${item.netValueUsdc}, ${item.reason}`
    );
  }
  console.log("");
  console.log("Payments made:");
  for (const payment of result.purchases) {
    console.log(`- ${payment.id}: paid ${payment.provider} $${payment.amountUsdc} for ${payment.resourceId}`);
  }
  console.log("");
  console.log("Skips:");
  for (const skip of result.skipped) {
    console.log(`- ${skip.resourceId}: ${skip.reason}`);
  }
  console.log("");
  console.log("Summary:");
  console.log(JSON.stringify(result.summary, null, 2));
}

function loadMarketFromArg() {
  const index = process.argv.indexOf("--market");
  if (index === -1) return defaultMarket;
  const candidate = process.argv[index + 1];
  if (!candidate) throw new Error("--market requires a JSON path");
  const resolved = path.resolve(candidate);
  return JSON.parse(fs.readFileSync(resolved, "utf8"));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = runRfb01AutonomousBuyer(loadMarketFromArg());
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHuman(result);
  }
}

export { defaultMarket, evaluateResource, utilityFor, chooseOptimalPortfolio };
