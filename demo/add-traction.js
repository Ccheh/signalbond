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

function requireFields(args, fields) {
  const missing = fields.filter((field) => !args[field]);
  if (missing.length) {
    throw new Error(`missing required fields: ${missing.join(", ")}`);
  }
}

function isRealTxHash(value) {
  return /^0x[a-fA-F0-9]{64}$/.test(value);
}

function isValidReceipt(value) {
  return value === "simulated" || isRealTxHash(value);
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
  appendRow("traction/providers.csv", [
    args.date || new Date().toISOString().slice(0, 10),
    args.handle,
    args.role,
    args.signal,
    args.price,
    args.status || "contacted",
    args.feedback || "",
    args.change || ""
  ]);
}

function addPayment(args) {
  requireFields(args, ["payment", "buyer", "provider", "signal", "amount", "rail", "receipt"]);
  requirePositiveAmount(args.amount, "amount");
  if (!isValidReceipt(args.receipt)) {
    throw new Error("receipt must be 'simulated' or a 0x-prefixed 32-byte transaction hash");
  }
  appendRow("traction/payments.csv", [
    args.date || new Date().toISOString().slice(0, 10),
    args.payment,
    args.buyer,
    args.provider,
    args.signal,
    args.amount,
    args.rail,
    args.receipt
  ]);
}

function usage() {
  return `Usage:
  node demo/add-traction.js provider --handle @name --role provider --signal "BTC funding" --price 0.012 --status simulated
  node demo/add-traction.js payment --payment pay-001 --buyer plinth-agent-5 --provider @name --signal sig-001 --amount 0.012 --rail simulator --receipt simulated

Receipt should be "simulated" for simulator rows, or a real 0x-prefixed 32-byte tx hash for Arc testnet rows.`;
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
