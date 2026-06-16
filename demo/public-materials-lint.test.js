import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const forbidden = /\b(codex|claude|chatgpt|openai|ai assistant|assistant)\b/i;
const publicRoots = ["README.md", "docs", "artifacts", "audits", "web", "package.json"];
const violations = [];

function walk(target) {
  const fullPath = path.join(projectRoot, target);
  if (!fs.existsSync(fullPath)) return;
  const stat = fs.statSync(fullPath);
  if (stat.isDirectory()) {
    for (const child of fs.readdirSync(fullPath)) walk(path.join(target, child));
    return;
  }
  if (!/\.(md|html|json|txt|csv)$/.test(fullPath)) return;
  const text = fs.readFileSync(fullPath, "utf8");
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (forbidden.test(line)) violations.push(`${target}:${index + 1}`);
  });
}

publicRoots.forEach(walk);

assert.deepEqual(violations, []);

console.log("SignalBond public materials lint passed");
