import { runSimulation } from "./signalbond-sim.js";
import { defaultMarket, runRfb01AutonomousBuyer } from "./rfb01-autonomous-buyer.js";
import { pathToFileURL } from "node:url";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function applyOutcomeScores(market, verifications) {
  const nextMarket = clone(market);
  const byProvider = new Map(verifications.map((item) => [item.providerId, item]));

  nextMarket.providers = nextMarket.providers.map((provider) => {
    const verification = byProvider.get(provider.id);
    if (!verification) return provider;
    return {
      ...provider,
      score: verification.nextProviderScore,
      scoreSource: `${verification.verificationSource} ROI ${verification.roiMultiple}x on ${verification.signalId}`
    };
  });

  return nextMarket;
}

export function runLearningLoop() {
  const before = runRfb01AutonomousBuyer(defaultMarket);
  const signalOutcome = runSimulation();
  const nextMarket = applyOutcomeScores(defaultMarket, signalOutcome.verifications);
  const after = runRfb01AutonomousBuyer(nextMarket);

  const changedProviders = nextMarket.providers
    .filter((provider) => provider.scoreSource)
    .map((provider) => {
      const prior = defaultMarket.providers.find((item) => item.id === provider.id);
      return {
        providerId: provider.id,
        provider: provider.displayName,
        priorScore: prior.score,
        nextScore: provider.score,
        source: provider.scoreSource
      };
    });

  return {
    changedProviders,
    before: before.summary,
    after: after.summary,
    beforePurchases: before.purchases.map((item) => item.resourceId),
    afterPurchases: after.purchases.map((item) => item.resourceId)
  };
}

function printHuman(result) {
  console.log("SignalBond learning loop");
  console.log("");
  console.log("Provider score updates from simulated outcomes:");
  for (const item of result.changedProviders) {
    console.log(`- ${item.provider}: ${item.priorScore} -> ${item.nextScore} (${item.source})`);
  }
  console.log("");
  console.log("Before RFB01 purchases:", result.beforePurchases.join(", "));
  console.log("After RFB01 purchases:", result.afterPurchases.join(", "));
  console.log("");
  console.log("Before summary:", JSON.stringify(result.before, null, 2));
  console.log("After summary:", JSON.stringify(result.after, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = runLearningLoop();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHuman(result);
  }
}
