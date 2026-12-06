#!/usr/bin/env node
/**
 * Zero-dependency Node.js companion search helper for ui-ux-pro-max CSV datasets
 * (Used on environments where Python is not installed).
 * Usage: node scripts/search.mjs "luxury leather furniture" --domain colors
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '..', 'data');

const args = process.argv.slice(2);
const query = (args.find((a) => !a.startsWith('--')) || '').toLowerCase();
const domainIdx = args.indexOf('--domain');
const domain = domainIdx >= 0 && args[domainIdx + 1] ? args[domainIdx + 1].toLowerCase() : 'styles';

const domainMap = {
  color: 'colors.csv',
  colors: 'colors.csv',
  style: 'styles.csv',
  styles: 'styles.csv',
  typography: 'typography.csv',
  ux: 'ux-guidelines.csv',
  product: 'products.csv',
  landing: 'landing.csv',
  motion: 'motion.csv',
};

const targetFile = path.join(dataDir, domainMap[domain] || 'styles.csv');
if (!fs.existsSync(targetFile)) {
  console.error(`Dataset not found: ${targetFile}`);
  process.exit(1);
}

const terms = query.split(/\s+/).filter(Boolean);
const lines = fs.readFileSync(targetFile, 'utf8').split(/\r?\n/).filter(Boolean);
const header = lines[0];
const scored = lines
  .slice(1)
  .map((line) => {
    const lower = line.toLowerCase();
    const score = terms.reduce((acc, term) => acc + (lower.includes(term) ? 1 : 0), 0);
    return { line, score };
  })
  .filter((r) => r.score > 0)
  .sort((a, b) => b.score - a.score)
  .slice(0, 5);

console.log(`=== UI/UX PRO MAX MATCHES (${path.basename(targetFile)}) ===`);
console.log(`COLUMNS: ${header}`);
for (const item of scored) {
  console.log(`[score=${item.score}] ${item.line}`);
}
