#!/usr/bin/env node
// Token census (organising principle P4, boring categories first): per
// category, how many tokens the generated CSS declares and how many reach a
// Tailwind utility. Reports only; it gates nothing.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

function Usage() {
  console.log(`Usage: node scripts/token-census.mjs [options]
  -j, --json   print JSON instead of a table
  -h, --help   show this help`);
}
const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) { Usage(); process.exit(0); }
const json = args.includes('-j') || args.includes('--json');
if (args.some((a) => !['-j', '--json'].includes(a))) { Usage(); process.exit(2); }

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'packages', 'themes', 'src', 'phosphor');
const read = (f) => readFileSync(join(dir, f), 'utf8');
const declared = new Set([...`${read('phosphor.tokens.css')}${read('motion.css')}${read('scale.css')}`.matchAll(/^\s*--([a-z0-9-]+):/gm)].map((m) => m[1]));
const tw = read('phosphor.tailwind.css');
const CATEGORIES = {
  colour: { is: (n) => tw.includes(`--color-${n}: var(--${n})`), used: (n) => true },
  spacing: { is: (n) => /^space-/.test(n), used: () => true, note: "Tailwind's --spacing unit (4px) is the scale" },
  radius: { is: (n) => /^radius/.test(n), used: (n) => tw.includes(`var(--${n})`) },
  typography: { is: (n) => /^(font|display|text)-/.test(n), used: (n) => tw.includes(`--${n}`) || /^font-(sans|mono)$/.test(n) },
  shadow: { is: (n) => /^shadow-/.test(n), used: (n) => tw.includes(`var(--${n})`) },
  stacking: { is: (n) => /^layer-/.test(n), used: (n) => tw.includes(`var(--${n})`) },
  opacity: { is: (n) => /^opacity-/.test(n), used: (n) => tw.includes(`var(--${n})`) },
  // Deprecated --<name>-duration aliases are not counted: one name per value.
  motion: { is: (n) => /^(duration|ease)(-|$)/.test(n), used: (n) => tw.includes(`var(--${n})`) },
};
const rows = Object.entries(CATEGORIES).map(([category, { is, used, note }]) => {
  const names = [...declared].filter(is);
  return { category, tokens: names.length, inTailwind: names.filter(used).length, note: note ?? '' };
});
rows.push({ category: 'breakpoints', tokens: 0, inTailwind: 0, note: "Tailwind's stock breakpoints; no system token" });
if (json) console.log(JSON.stringify(rows, null, 2));
else {
  console.log('category      tokens  in Tailwind theme file');
  for (const r of rows) console.log(`${r.category.padEnd(13)} ${String(r.tokens).padStart(6)}  ${String(r.inTailwind).padStart(6)}  ${r.note}`);
  const empty = rows.filter((r) => r.tokens === 0).map((r) => r.category);
  if (empty.length) console.log(`\ncategories at zero: ${empty.join(', ')}`);
}
