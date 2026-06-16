import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runSimulation } from "./signalbond-sim.js";
import { validateLedgers } from "./validate-ledgers.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const PLINTH_V0 = "0xc2994ce3df612ebd2f898244a992a0bbfef86627";
const VAULT_5 = "0xefb495a02c14af970104d62e9623d83eea8d0b725dea9ffd6b7aa479284430fc";
const REPORT_PNL_TX = "0x0f15c4e1e0583aa14fc28ce1f0c1cb680efee5f5f2147d18bdf915d148d41002";
const ASTER_REVIEW_TX = "0x7ee06f9c18faf6e9c05fee9136ec3b8bc6ce06f7a934d7735342480ba5bad8e5";
const REVIEW_BASE_URI = "https://raw.githubusercontent.com/Ccheh/signalbond/main/artifacts";
const EXPECTED_CHAIN_ID = 5042002;

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) throw new Error(`env file not found: ${filePath}`);
  const text = fs.readFileSync(filePath, "utf8");
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (quoted && char === '"' && next === '"') {
      current += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (!quoted && char === ",") {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

function readCsv(relativePath) {
  const text = fs.readFileSync(path.join(projectRoot, relativePath), "utf8").trimEnd();
  const lines = text.split(/\r?\n/);
  const header = parseCsvLine(lines[0]);
  return lines.slice(1).filter(Boolean).map((line) => {
    const cells = parseCsvLine(line);
    return Object.fromEntries(header.map((key, index) => [key, cells[index] || ""]));
  });
}

function runCast(args) {
  const result = spawnSync("cast", args, {
    cwd: projectRoot,
    encoding: "utf8",
    windowsHide: true
  });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || "cast failed").trim());
  }
  return result.stdout.trim();
}

function extractTxHash(output) {
  try {
    const parsed = JSON.parse(output);
    if (parsed.transactionHash) return parsed.transactionHash;
  } catch {
    // Fallback below.
  }
  const match = output.match(/0x[a-fA-F0-9]{64}/);
  if (!match) throw new Error(`could not find transaction hash in cast output: ${output}`);
  return match[0];
}

function hexToNumber(value) {
  return Number(BigInt(value));
}

function normalizeAddress(value) {
  return String(value || "").toLowerCase();
}

function verifyLinkageTx(txHash, rpcUrl, reviewHash) {
  const receipt = JSON.parse(runCast(["receipt", txHash, "--rpc-url", rpcUrl, "--json"]));
  const tx = JSON.parse(runCast(["tx", txHash, "--rpc-url", rpcUrl, "--json"]));
  const matchingLog = receipt.logs.find((log) =>
    normalizeAddress(log.address) === normalizeAddress(PLINTH_V0) &&
    normalizeAddress(log.topics?.[1]) === normalizeAddress(VAULT_5) &&
    String(log.data || "").toLowerCase().includes(reviewHash.slice(2).toLowerCase())
  );

  if (receipt.status !== "0x1") throw new Error("linkage review transaction failed");
  if (hexToNumber(tx.chainId) !== EXPECTED_CHAIN_ID) throw new Error("linkage review transaction is on the wrong chain");
  if (normalizeAddress(tx.to) !== normalizeAddress(PLINTH_V0)) throw new Error("linkage review was not sent to Plinth v0");
  if (!matchingLog) throw new Error("linkage review event with expected hash was not found");

  return {
    linkageReviewChainId: EXPECTED_CHAIN_ID,
    linkageReviewBlockNumber: hexToNumber(receipt.blockNumber),
    linkageReviewTxStatus: 1,
    linkageReviewFrom: normalizeAddress(receipt.from),
    linkageReviewTo: normalizeAddress(receipt.to),
    linkageReviewVerificationMethod: "arc-rpc-plinth-underwriter-review-event"
  };
}

function buildReview({ payment, outcome }) {
  const generatedAt = new Date().toISOString();
  return `# SignalBond Plinth Linkage Review

Generated: ${generatedAt}

## Scope

This is a post-Jun-15 SignalBond attribution review. It links one real Arc
testnet payment receipt to the existing Plinth verifiable-PnL pattern for Vault
#5. It does not claim that the May Aster trade happened during Lepton, and it
does not count operator-demo rows as external user traction.

## SignalBond payment evidence

- Signal ID: ${payment.signal_id}
- Payment ID: ${payment.payment_id}
- Provider: ${payment.provider}
- Provider wallet: ${payment.provider_wallet}
- Amount: ${payment.amount_usdc} USDC
- Arc chain ID: ${payment.chain_id}
- Payment tx: ${payment.tx_hash_or_simulated}
- Explorer: ${payment.explorer_url}
- RPC proof: status=${payment.tx_status}, block=${payment.block_number}, token=${payment.token_address}, atomic=${payment.amount_atomic}

## Outcome attribution

- Local outcome source: ${outcome.verificationSource}
- Simulated outcome PnL: ${outcome.outcomePnlUsdc} USDC
- ROI multiple: ${outcome.roiMultiple}x
- Provider score: ${outcome.priorProviderScore} -> ${outcome.nextProviderScore}

## Plinth verifier anchor

- Plinth contract: ${PLINTH_V0}
- Vault ID: ${VAULT_5}
- Historical reportPnL tx: ${REPORT_PNL_TX}
- Historical UnderwriterReviewPosted tx: ${ASTER_REVIEW_TX}
- Reported delta in Plinth docs: 0.00%

## Interpretation

The SignalBond-specific new evidence is the Arc payment receipt and this
linkage review. The Plinth transactions above are reused as the verifier
anchor: they show the existing PnL-reconciliation pattern that SignalBond uses
to turn paid inputs into provider ROI and score updates.
`;
}

try {
  loadEnvFile(path.resolve(projectRoot, "..", ".env"));
  const rpcUrl = process.env.ARC_TESTNET_RPC;
  const privateKey = process.env.SERVICE_PRIVATE_KEY || process.env.PRIVATE_KEY;
  if (!rpcUrl || !privateKey) throw new Error("missing ARC_TESTNET_RPC or signer private key in env");

  const ledgers = validateLedgers();
  if (ledgers.verifiedArcPayments < 1) {
    throw new Error("at least one RPC-verified Arc payment is required before posting linkage review");
  }

  const payments = readCsv("traction/payments.csv");
  const payment = payments.find((row) => row.payment_id === "pay-arc-001") ||
    payments.find((row) => row.receipt_type === "arc-testnet" && row.tx_status === "1");
  const outcome = runSimulation().verifications.find((item) => item.signalId === payment.signal_id);
  if (!payment || !outcome) throw new Error("could not match payment to simulated outcome");

  const artifactDir = path.join(projectRoot, "artifacts");
  fs.mkdirSync(artifactDir, { recursive: true });
  const reviewBody = buildReview({ payment, outcome });
  const reviewHash = runCast(["keccak", reviewBody]);
  const reviewFile = `signalbond-plinth-linkage-review-${reviewHash.slice(2, 10)}.md`;
  const reviewUri = `${REVIEW_BASE_URI}/${reviewFile}`;
  const reviewPath = path.join(artifactDir, reviewFile);
  fs.writeFileSync(reviewPath, reviewBody);

  const output = runCast([
    "send",
    PLINTH_V0,
    "postUnderwriterReview(bytes32,bytes32,string)",
    VAULT_5,
    reviewHash,
    reviewUri,
    "--rpc-url",
    rpcUrl,
    "--private-key",
    privateKey,
    "--json"
  ]);
  const reviewTx = extractTxHash(output);
  const linkageProof = verifyLinkageTx(reviewTx, rpcUrl, reviewHash);
  const explorer = (process.env.ARC_TESTNET_EXPLORER || "https://testnet.arcscan.app").replace(/\/$/, "");

  const bundle = {
    generatedAt: new Date().toISOString(),
    evidenceLevel: "operator-demo-with-real-arc-receipts",
    limitation: "The Arc payment and linkage review are post-Jun-15. The Plinth Aster verifier anchor is historical and is used as an architecture proof, not as new Lepton traction.",
    signalId: payment.signal_id,
    paymentId: payment.payment_id,
    paymentTx: payment.tx_hash_or_simulated,
    paymentExplorerUrl: payment.explorer_url,
    paymentChainId: Number(payment.chain_id),
    paymentBlockNumber: Number(payment.block_number),
    buyer: payment.buyer,
    buyerWallet: payment.buyer_wallet,
    provider: payment.provider,
    providerWallet: payment.provider_wallet,
    amountUsdc: Number(payment.amount_usdc),
    outcomeSource: outcome.verificationSource,
    simulatedOutcomePnlUsdc: outcome.outcomePnlUsdc,
    roiMultiple: outcome.roiMultiple,
    providerScoreBefore: outcome.priorProviderScore,
    providerScoreAfter: outcome.nextProviderScore,
    plinthContract: PLINTH_V0,
    vaultId: VAULT_5,
    reportPnlTx: REPORT_PNL_TX,
    historicalAsterReviewTx: ASTER_REVIEW_TX,
    linkageReviewTx: reviewTx,
    linkageReviewExplorerUrl: `${explorer}/tx/${reviewTx}`,
    ...linkageProof,
    reviewHash,
    reviewUri,
    reviewFile: `artifacts/${reviewFile}`
  };

  fs.writeFileSync(path.join(artifactDir, "proof-bundle.json"), `${JSON.stringify(bundle, null, 2)}\n`);
  console.log(JSON.stringify(bundle, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
