import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

function csvCell(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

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

function appendRow(relativePath, columns) {
  const fullPath = path.join(projectRoot, relativePath);
  fs.appendFileSync(fullPath, `${columns.map(csvCell).join(",")}\n`);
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

function readRows(relativePath) {
  const fullPath = path.join(projectRoot, relativePath);
  const text = fs.readFileSync(fullPath, "utf8").trimEnd();
  if (!text) return [];
  const lines = text.split(/\r?\n/);
  const header = parseCsvLine(lines[0]);
  return lines.slice(1).filter(Boolean).map((line) => {
    const cells = parseCsvLine(line);
    return Object.fromEntries(header.map((key, index) => [key, cells[index] || ""]));
  });
}

function requireFields(args, fields) {
  const missing = fields.filter((field) => !args[field]);
  if (missing.length) {
    throw new Error(`missing required fields: ${missing.join(", ")}`);
  }
}

function isRealTxHash(value) {
  return /^0x[a-fA-F0-9]{64}$/.test(value);
}

function isAddress(value) {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

function isValidReceipt(type, value) {
  if (type === "simulated") return value === "simulated";
  if (type === "arc-testnet") return isRealTxHash(value);
  return false;
}

function requirePositiveAmount(value, label) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error(`${label} must be a positive number`);
  }
}

function addProvider(args) {
  requireFields(args, ["handle", "role", "signal", "price"]);
  requirePositiveAmount(args.price, "price");
  if (readRows("traction/providers.csv").some((row) => row.handle.toLowerCase() === args.handle.toLowerCase())) {
    throw new Error(`provider handle already exists: ${args.handle}`);
  }
  const evidenceType = args.evidence || "operator-demo";
  if (!["operator-demo", "user-confirmed"].includes(evidenceType)) {
    throw new Error("evidence must be operator-demo or user-confirmed");
  }
  if (args.wallet && !isAddress(args.wallet)) {
    throw new Error("wallet must be a 0x-prefixed address");
  }
  appendRow("traction/providers.csv", [
    args.date || new Date().toISOString().slice(0, 10),
    args.handle,
    args.role,
    args.signal,
    args.price,
    args.status || "contacted",
    evidenceType,
    args.url || "",
    args.wallet || "",
    args.consent || (evidenceType === "operator-demo" ? "false" : ""),
    args.verified || "",
    args.note || "",
    args.feedback || "",
    args.change || ""
  ]);
}

function addPayment(args) {
  requireFields(args, ["payment", "buyer", "provider", "signal", "amount", "rail", "receipt"]);
  requirePositiveAmount(args.amount, "amount");
  const existingPayments = readRows("traction/payments.csv");
  if (existingPayments.some((row) => row.payment_id === args.payment)) {
    throw new Error(`payment id already exists: ${args.payment}`);
  }
  const receiptType = args["receipt-type"] || (args.receipt === "simulated" ? "simulated" : "arc-testnet");
  if (!isValidReceipt(receiptType, args.receipt)) {
    throw new Error("receipt must match receipt-type: simulated or arc-testnet 0x-prefixed 32-byte tx hash");
  }
  if (receiptType === "arc-testnet" && existingPayments.some((row) => row.tx_hash_or_simulated.toLowerCase() === args.receipt.toLowerCase())) {
    throw new Error(`receipt already exists: ${args.receipt}`);
  }
  if (args.wallet && !isAddress(args.wallet)) {
    throw new Error("wallet must be a 0x-prefixed provider address");
  }
  appendRow("traction/payments.csv", [
    args.date || new Date().toISOString().slice(0, 10),
    args.payment,
    args.buyer,
    args["buyer-wallet"] || "",
    args.provider,
    args.wallet || "",
    args.signal,
    args.amount,
    args.rail,
    receiptType,
    args.receipt,
    args.explorer || "",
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
}

function usage() {
  return `Usage:
  node demo/add-traction.js provider --handle @name --role provider --signal "BTC funding" --price 0.012 --evidence user-confirmed --url https://example.com --wallet 0x... --consent true --verified 2026-06-16T00:00:00.000Z
  node demo/add-traction.js payment --payment pay-001 --buyer plinth-agent-5 --buyer-wallet 0x... --provider @name --wallet 0x... --signal sig-001 --amount 0.012 --rail simulator --receipt-type simulated --receipt simulated

Receipt should be "simulated" for simulator rows, or a real 0x-prefixed 32-byte tx hash with --receipt-type arc-testnet for Arc testnet rows.`;
}

const args = parseArgs(process.argv.slice(2));
const mode = args._[0];

try {
  if (mode === "provider") {
    addProvider(args);
    console.log("provider traction row added");
  } else if (mode === "payment") {
    addPayment(args);
    console.log("payment traction row added");
  } else {
    console.log(usage());
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  console.log(usage());
  process.exitCode = 1;
}
