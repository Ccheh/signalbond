import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const ARC_TESTNET_USDC = "0x3600000000000000000000000000000000000000";

function parseArgs(argv) {
  const result = { _: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (item.startsWith("--")) {
      const key = item.slice(2);
      result[key] = argv[index + 1] || "";
      index += 1;
    } else {
      result._.push(item);
    }
  }
  return result;
}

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

function csvCell(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

function requireFields(args, fields) {
  const missing = fields.filter((field) => !args[field]);
  if (missing.length) throw new Error(`missing required fields: ${missing.join(", ")}`);
}

function parseUsdcUnits(amountText, decimals) {
  if (!/^\d+(\.\d{1,6})?$/.test(amountText)) {
    throw new Error("amount must be positive with at most 6 decimals");
  }
  const [whole, fraction = ""] = amountText.split(".");
  const padded = fraction.padEnd(decimals, "0");
  const units = BigInt(whole) * 10n ** BigInt(decimals) + BigInt(padded || "0");
  if (units <= 0n) throw new Error("amount must be greater than zero");
  return `${units}`;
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

function appendPaymentRow(row) {
  const fullPath = path.join(projectRoot, "traction", "payments.csv");
  fs.appendFileSync(fullPath, `${row.map(csvCell).join(",")}\n`);
}

function extractTxHash(output) {
  try {
    const parsed = JSON.parse(output);
    if (parsed.transactionHash) return parsed.transactionHash;
  } catch {
    // Fall through to regex for older cast output.
  }
  const match = output.match(/0x[a-fA-F0-9]{64}/);
  if (!match) throw new Error(`could not find transaction hash in cast output: ${output}`);
  return match[0];
}

const args = parseArgs(process.argv.slice(2));

try {
  requireFields(args, ["payment", "buyer", "provider", "provider-wallet", "signal", "amount"]);
  loadEnvFile(args.env || path.resolve(projectRoot, "..", ".env"));

  const rpcUrl = process.env.ARC_TESTNET_RPC;
  const privateKey = process.env.PRIVATE_KEY;
  const configuredUsdc = process.env.USDC_TESTNET_ADDRESS;
  const usdc = ARC_TESTNET_USDC;
  const explorer = process.env.ARC_TESTNET_EXPLORER || "https://testnet.arcscan.app";

  if (!rpcUrl || !privateKey) throw new Error("missing ARC_TESTNET_RPC or PRIVATE_KEY in env");
  if (configuredUsdc && configuredUsdc.toLowerCase() !== ARC_TESTNET_USDC.toLowerCase()) {
    throw new Error("configured USDC_TESTNET_ADDRESS does not match pinned Arc testnet USDC");
  }
  if (!/^0x[a-fA-F0-9]{40}$/.test(args["provider-wallet"])) {
    throw new Error("provider-wallet must be a 0x-prefixed address");
  }

  const decimalsText = runCast([
    "call",
    usdc,
    "decimals()(uint8)",
    "--rpc-url",
    rpcUrl
  ]);
  const decimals = Number(decimalsText.match(/\d+/)?.[0] || "6");
  if (decimals !== 6) throw new Error(`expected 6-decimal USDC, got ${decimals}`);

  const units = parseUsdcUnits(args.amount, decimals);
  const buyerWallet = runCast(["wallet", "address", "--private-key", privateKey]).toLowerCase();
  const output = runCast([
    "send",
    usdc,
    "transfer(address,uint256)",
    args["provider-wallet"],
    units,
    "--rpc-url",
    rpcUrl,
    "--private-key",
    privateKey,
    "--json"
  ]);
  const txHash = extractTxHash(output);
  const explorerUrl = `${explorer.replace(/\/$/, "")}/tx/${txHash}`;

  appendPaymentRow([
    args.date || new Date().toISOString().slice(0, 10),
    args.payment,
    args.buyer,
    buyerWallet,
    args.provider,
    args["provider-wallet"],
    args.signal,
    args.amount,
    args.rail || "arc-testnet-usdc-transfer",
    "arc-testnet",
    txHash,
    explorerUrl,
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    ""
  ]);

  console.log(JSON.stringify({ txHash, explorerUrl }, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
