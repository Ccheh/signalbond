import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

function parseCsv(text) {
  const lines = text.trimEnd().split(/\r?\n/);
  if (lines.length === 0 || lines[0] === "") return { header: [], rows: [] };
  const header = parseCsvLine(lines[0]);
  const rows = lines.slice(1).filter(Boolean).map((line) => {
    const cells = parseCsvLine(line);
    return Object.fromEntries(header.map((key, index) => [key, cells[index] || ""]));
  });
  return { header, rows };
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
  const fullPath = path.join(projectRoot, relativePath);
  return parseCsv(fs.readFileSync(fullPath, "utf8"));
}

function hasHeaders(actual, expected) {
  return expected.every((header) => actual.includes(header));
}

export function validateLedgers() {
  const providers = readCsv("traction/providers.csv");
  const payments = readCsv("traction/payments.csv");

  const providerHeaderOk = hasHeaders(providers.header, [
    "date",
    "handle",
    "role",
    "signal_title",
    "price_usdc",
    "status",
    "feedback",
    "change_made"
  ]);

  const paymentHeaderOk = hasHeaders(payments.header, [
    "date",
    "payment_id",
    "buyer",
    "provider",
    "signal_id",
    "amount_usdc",
    "rail",
    "tx_hash_or_simulated"
  ]);

  const externalProviderRows = providers.rows.filter((row) => row.handle && !row.handle.includes("example"));
  const simulatedPayments = payments.rows.filter((row) => row.tx_hash_or_simulated === "simulated");
  const realPayments = payments.rows.filter((row) => /^0x[a-fA-F0-9]{64}$/.test(row.tx_hash_or_simulated));
  const invalidPayments = payments.rows.filter((row) => {
    const receipt = row.tx_hash_or_simulated;
    return receipt !== "simulated" && !/^0x[a-fA-F0-9]{64}$/.test(receipt);
  });
  const invalidAmounts = payments.rows.filter((row) => {
    const amount = Number(row.amount_usdc);
    return !Number.isFinite(amount) || amount <= 0;
  });

  return {
    providerHeaderOk,
    paymentHeaderOk,
    receiptsValid: invalidPayments.length === 0,
    amountsValid: invalidAmounts.length === 0,
    providerRows: providers.rows.length,
    externalProviderRows: externalProviderRows.length,
    paymentRows: payments.rows.length,
    simulatedPayments: simulatedPayments.length,
    realPayments: realPayments.length,
    invalidPayments: invalidPayments.length,
    invalidAmounts: invalidAmounts.length,
    readyForStandoutTraction: externalProviderRows.length >= 3 && payments.rows.length >= 10,
    readyForGrandPrizeReceipts: externalProviderRows.length >= 3 && realPayments.length >= 3 && invalidPayments.length === 0
  };
}

const result = validateLedgers();
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(result, null, 2));
}
