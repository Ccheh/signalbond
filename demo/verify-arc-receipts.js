import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const EXPECTED_CHAIN_ID = 5042002;
const ARC_TESTNET_USDC = "0x3600000000000000000000000000000000000000";
const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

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

function parseCsv(text) {
  const lines = text.trimEnd().split(/\r?\n/);
  const header = parseCsvLine(lines[0]);
  const rows = lines.slice(1).filter(Boolean).map((line) => {
    const cells = parseCsvLine(line);
    return Object.fromEntries(header.map((key, index) => [key, cells[index] || ""]));
  });
  return { header, rows };
}

function csvCell(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

function writeCsv(filePath, header, rows) {
  const lines = [
    header.join(","),
    ...rows.map((row) => header.map((key) => csvCell(row[key] || "")).join(","))
  ];
  fs.writeFileSync(filePath, `${lines.join("\n")}\n`);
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

function hexToNumber(value) {
  return Number(BigInt(value));
}

function normalizeAddress(value) {
  return String(value || "").toLowerCase();
}

function topicAddress(topic) {
  return `0x${topic.slice(-40)}`.toLowerCase();
}

function amountToAtomic(amountText) {
  if (!/^\d+(\.\d{1,6})?$/.test(amountText)) {
    throw new Error(`invalid USDC amount: ${amountText}`);
  }
  const [whole, fraction = ""] = amountText.split(".");
  return (BigInt(whole) * 1_000_000n + BigInt(fraction.padEnd(6, "0") || "0")).toString();
}

function findTransferLog(receipt, tokenAddress, buyerWallet, providerWallet, expectedAtomic) {
  const token = normalizeAddress(tokenAddress);
  const buyer = normalizeAddress(buyerWallet);
  const provider = normalizeAddress(providerWallet);
  return receipt.logs.find((log) =>
    normalizeAddress(log.address) === token &&
    normalizeAddress(log.topics?.[0]) === TRANSFER_TOPIC &&
    topicAddress(log.topics?.[1] || "") === buyer &&
    topicAddress(log.topics?.[2] || "") === provider &&
    BigInt(log.data) === BigInt(expectedAtomic)
  );
}

function verifyRow(row, rpcUrl, tokenAddress) {
  const txHash = row.tx_hash_or_simulated;
  const receipt = JSON.parse(runCast(["receipt", txHash, "--rpc-url", rpcUrl, "--json"]));
  const tx = JSON.parse(runCast(["tx", txHash, "--rpc-url", rpcUrl, "--json"]));
  const expectedAtomic = amountToAtomic(row.amount_usdc);
  const transfer = findTransferLog(receipt, tokenAddress, row.buyer_wallet, row.provider_wallet, expectedAtomic);

  if (!transfer) {
    throw new Error(`no matching USDC Transfer log for ${row.payment_id}`);
  }
  if (hexToNumber(tx.chainId) !== EXPECTED_CHAIN_ID) {
    throw new Error(`wrong chain id for ${row.payment_id}`);
  }
  if (receipt.status !== "0x1") {
    throw new Error(`failed tx status for ${row.payment_id}`);
  }
  if (normalizeAddress(tx.to) !== normalizeAddress(tokenAddress)) {
    throw new Error(`tx.to is not configured USDC for ${row.payment_id}`);
  }
  if (normalizeAddress(receipt.from) !== normalizeAddress(row.buyer_wallet)) {
    throw new Error(`receipt sender does not match buyer wallet for ${row.payment_id}`);
  }

  return {
    chain_id: String(EXPECTED_CHAIN_ID),
    block_number: String(hexToNumber(receipt.blockNumber)),
    tx_status: "1",
    from_address: normalizeAddress(receipt.from),
    to_address: normalizeAddress(row.provider_wallet),
    token_address: normalizeAddress(tokenAddress),
    amount_atomic: expectedAtomic,
    decimals: "6",
    verified_at: new Date().toISOString(),
    verification_method: "arc-rpc-usdc-transfer-log"
  };
}

try {
  loadEnvFile(path.resolve(projectRoot, "..", ".env"));
  const rpcUrl = process.env.ARC_TESTNET_RPC;
  const configuredToken = process.env.USDC_TESTNET_ADDRESS;
  const tokenAddress = ARC_TESTNET_USDC;
  if (!rpcUrl) {
    throw new Error("missing ARC_TESTNET_RPC in env");
  }
  if (configuredToken && configuredToken.toLowerCase() !== ARC_TESTNET_USDC.toLowerCase()) {
    throw new Error("configured USDC_TESTNET_ADDRESS does not match pinned Arc testnet USDC");
  }

  const paymentPath = path.join(projectRoot, "traction", "payments.csv");
  const parsed = parseCsv(fs.readFileSync(paymentPath, "utf8"));
  let verified = 0;

  for (const row of parsed.rows) {
    if (row.receipt_type !== "arc-testnet") continue;
    Object.assign(row, verifyRow(row, rpcUrl, tokenAddress));
    verified += 1;
  }

  writeCsv(paymentPath, parsed.header, parsed.rows);
  console.log(JSON.stringify({ verified }, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
