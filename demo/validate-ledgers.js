import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const ARC_TESTNET_USDC = "0x3600000000000000000000000000000000000000";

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

function isAddress(value) {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

function isRealTxHash(value) {
  return /^0x[a-fA-F0-9]{64}$/.test(value);
}

function amountToAtomic(amountText) {
  if (!/^\d+(\.\d{1,6})?$/.test(amountText)) return "";
  const [whole, fraction = ""] = amountText.split(".");
  return (BigInt(whole) * 1_000_000n + BigInt(fraction.padEnd(6, "0") || "0")).toString();
}

function uniqueCount(values) {
  return new Set(values.filter(Boolean).map((value) => value.toLowerCase())).size;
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
    "evidence_type",
    "evidence_url",
    "wallet",
    "consent_to_credit",
    "verified_at",
    "evidence_note",
    "feedback",
    "change_made"
  ]);

  const paymentHeaderOk = hasHeaders(payments.header, [
    "date",
    "payment_id",
    "buyer",
    "buyer_wallet",
    "provider",
    "provider_wallet",
    "signal_id",
    "amount_usdc",
    "rail",
    "receipt_type",
    "tx_hash_or_simulated",
    "explorer_url",
    "chain_id",
    "block_number",
    "tx_status",
    "from_address",
    "to_address",
    "token_address",
    "amount_atomic",
    "decimals",
    "verified_at",
    "verification_method"
  ]);

  const externalProviderRows = providers.rows.filter((row) =>
    row.handle &&
    row.evidence_type === "user-confirmed" &&
    row.status !== "operator-demo" &&
    row.consent_to_credit === "true" &&
    row.verified_at &&
    Number(row.price_usdc) > 0 &&
    row.feedback &&
    (row.evidence_url || row.evidence_note || isAddress(row.wallet))
  );
  const operatorProviderRows = providers.rows.filter((row) => row.evidence_type === "operator-demo");
  const providerByHandle = new Map(providers.rows.map((row) => [row.handle, row]));
  const duplicateProviderHandles = providers.rows.length - uniqueCount(providers.rows.map((row) => row.handle));

  const simulatedPayments = payments.rows.filter((row) =>
    row.receipt_type === "simulated" && row.tx_hash_or_simulated === "simulated"
  );
  const arcHashRows = payments.rows.filter((row) =>
    row.receipt_type === "arc-testnet" && isRealTxHash(row.tx_hash_or_simulated)
  );
  const verifiedArcPayments = payments.rows.filter((row) => {
    const provider = providerByHandle.get(row.provider);
    return row.receipt_type === "arc-testnet" &&
      isRealTxHash(row.tx_hash_or_simulated) &&
      row.explorer_url === `https://testnet.arcscan.app/tx/${row.tx_hash_or_simulated}` &&
      row.chain_id === "5042002" &&
      Number(row.block_number) > 0 &&
      row.tx_status === "1" &&
      isAddress(row.buyer_wallet) &&
      isAddress(row.from_address) &&
      isAddress(row.to_address) &&
      isAddress(row.token_address) &&
      row.token_address.toLowerCase() === ARC_TESTNET_USDC.toLowerCase() &&
      row.amount_atomic === amountToAtomic(row.amount_usdc) &&
      row.decimals === "6" &&
      row.verification_method === "arc-rpc-usdc-transfer-log" &&
      provider &&
      (!provider.wallet || provider.wallet.toLowerCase() === row.provider_wallet.toLowerCase()) &&
      row.from_address.toLowerCase() === row.buyer_wallet.toLowerCase() &&
      row.to_address.toLowerCase() === row.provider_wallet.toLowerCase();
  });
  const operatorDemoPayments = payments.rows.filter((row) =>
    row.receipt_type === "arc-testnet" && row.provider.includes("operator-demo")
  );
  const verifiedExternalArcPayments = verifiedArcPayments.filter((row) => {
    const provider = providerByHandle.get(row.provider);
    return provider && externalProviderRows.includes(provider);
  });
  const duplicatePaymentIds = payments.rows.length - uniqueCount(payments.rows.map((row) => row.payment_id));
  const duplicateTxHashes = arcHashRows.length - uniqueCount(arcHashRows.map((row) => row.tx_hash_or_simulated));
  const missingProviders = payments.rows.filter((row) => row.provider && !providerByHandle.has(row.provider));
  const invalidPayments = payments.rows.filter((row) => {
    const receipt = row.tx_hash_or_simulated;
    if (row.receipt_type === "simulated") return receipt !== "simulated";
    if (row.receipt_type === "arc-testnet") return !isRealTxHash(receipt);
    return true;
  });
  const unverifiedArcPayments = arcHashRows.length - verifiedArcPayments.length;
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
    operatorProviderRows: operatorProviderRows.length,
    duplicateProviderHandles,
    paymentRows: payments.rows.length,
    simulatedPayments: simulatedPayments.length,
    arcHashRows: arcHashRows.length,
    verifiedArcPayments: verifiedArcPayments.length,
    verifiedExternalArcPayments: verifiedExternalArcPayments.length,
    operatorDemoPayments: operatorDemoPayments.length,
    invalidPayments: invalidPayments.length,
    unverifiedArcPayments,
    invalidAmounts: invalidAmounts.length,
    missingProviders: missingProviders.length,
    duplicatePaymentIds,
    duplicateTxHashes,
    readyForStandoutTraction: externalProviderRows.length >= 3 && payments.rows.length >= 10,
    readyForGrandPrizeReceipts: externalProviderRows.length >= 3 &&
      verifiedExternalArcPayments.length >= 3 &&
      invalidPayments.length === 0 &&
      unverifiedArcPayments === 0 &&
      duplicatePaymentIds === 0 &&
      duplicateTxHashes === 0 &&
      missingProviders.length === 0
  };
}

const result = validateLedgers();
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(result, null, 2));
}
