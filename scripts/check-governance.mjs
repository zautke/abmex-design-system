#!/usr/bin/env node
// Governance ratchet: counts known rule violations per file and compares them
// with scripts/governance-baseline.json. A count may only go down. New
// violations fail; fixed violations fail until the baseline is tightened with
// --update, so the baseline never overstates what is allowed.
// Rules and their sources: docs/governance/ENFORCEMENT.md.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const BASELINE = join(ROOT, 'scripts', 'governance-baseline.json');

function usage() {
  console.log(`Usage: node scripts/check-governance.mjs [options]

  -u, --update   rewrite the baseline to the current counts (only after a
                 deliberate fix; never to admit a new violation)
  -l, --list     print every current violation with file and count
  -h, --help     show this help`);
}

// @abmex/ui (v1, frozen) and @abmex/ui-v2 (contract 1.0) share the component rules.
const UI_SRC = /^packages\/(ui(-v2)?\/src|ai\/src\/components)\//;
const SOURCE = /\.(ts|tsx|css)$/;
const TEST = /(\.test\.|\.stories\.|type-tests|__tests__)/;

// Each rule: which files it reads and how many violations a file has.
const RULES = {
  // CCC-4 / CF-04: no rank vocabulary in directory names.
  'rank-directory': {
    count: (_text, file) =>
      file.split('/').slice(0, -1).some((part) => /^(atoms|molecules|organisms|primitives|core|patterns)$/.test(part)) ? 1 : 0,
  },
  // CCC-4 / CF-04: no Base* identifiers exported.
  'base-prefix-export': {
    count: (text) => (text.match(/export\s+(?:default\s+)?(?:function|const|class|type|interface)\s+Base[A-Z]\w*/g) ?? []).length,
  },
  // CF-10: components take colour from tokens, never literals.
  'raw-colour-literal': {
    only: (file) => UI_SRC.test(file) && /\.(ts|tsx)$/.test(file),
    count: (text) => (text.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-zA-Z_-])|\b(?:rgba?|hsla?|oklch|oklab)\(\s*[\d.]/g) ?? []).length,
  },
  // Styleguide: no functional text below 11px.
  'text-below-11px': {
    only: (file) => UI_SRC.test(file) && file.endsWith('.tsx'),
    // Arbitrary sizes count in px or rem (16px = 1rem), so a px-to-rem rewrite cannot hide one.
    count: (text) => (text.match(/\btext-3xs\b/g) ?? []).length
      + [...text.matchAll(/\btext-\[(\d*\.?\d+)(px|rem)\]/g)].filter(([, n, unit]) => Number(n) * (unit === 'rem' ? 16 : 1) < 11).length,
  },
  // `--warning` is a fill, exempt from the text contrast gate; warning text is `--warning-soft-fg`.
  'warning-as-text': {
    only: (file) => UI_SRC.test(file),
    count: (text) => (text.match(/\btext-warning(?![\w-])|(?<![\w-])color:\s*['"]?var\(--warning\)/g) ?? []).length,
  },
  // Base-library ruling (2026-12-06): HeroUI is a replaceable styled layer.
  // Its imports are counted so the coupling can only shrink.
  'heroui-import': {
    only: (file) => UI_SRC.test(file) && /\.(ts|tsx)$/.test(file),
    count: (text) => (text.match(/from\s+['"]@heroui\/[^'"]+['"]/g) ?? []).length,
  },
  // Owner ruling 2026-12-07: sizes are rem. @abmex/ui-v2 starts at zero px
  // lengths; v1 is frozen and counted by the rem phase, not here.
  'px-length': {
    only: (file) => file.startsWith('packages/ui-v2/src/') || file.startsWith('packages/ai/src/components/'),
    count: (text) => (text.match(/\b\d*\.?\d+px\b/g) ?? []).length,
  },
  // Governance: the system never names a consumer.
  'consumer-name': {
    count: (text) => (text.match(/\bMerlyn\w*/g) ?? []).length,
  },
};

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (SOURCE.test(name) && !TEST.test(full)) out.push(full);
  }
  return out;
}

function measure() {
  const result = Object.fromEntries(Object.keys(RULES).map((rule) => [rule, {}]));
  const packages = join(ROOT, 'packages');
  for (const pkg of readdirSync(packages)) {
    const src = join(packages, pkg, 'src');
    try { statSync(src); } catch { continue; }
    for (const full of walk(src)) {
      const file = relative(ROOT, full).split(sep).join('/');
      const text = readFileSync(full, 'utf8');
      for (const [rule, { only, count }] of Object.entries(RULES)) {
        if (only && !only(file)) continue;
        const n = count(text, file);
        if (n > 0) result[rule][file] = n;
      }
    }
  }
  return result;
}

const { values } = parseArgs({
  options: {
    update: { type: 'boolean', short: 'u' },
    list: { type: 'boolean', short: 'l' },
    help: { type: 'boolean', short: 'h' },
  },
});
if (values.help) { usage(); process.exit(0); }

const current = measure();
if (values.update) {
  writeFileSync(BASELINE, JSON.stringify(current, null, 2) + '\n');
  console.log(`baseline written: ${relative(ROOT, BASELINE)}`);
  process.exit(0);
}
if (values.list) {
  for (const [rule, files] of Object.entries(current)) {
    const total = Object.values(files).reduce((a, b) => a + b, 0);
    console.log(`${rule}: ${total}`);
    for (const [file, n] of Object.entries(files)) console.log(`  ${n}\t${file}`);
  }
  process.exit(0);
}

// @abmex/ui is frozen (owner, 2026-12-08). This is the git tree of packages/ui as it was frozen;
// it is not part of the baseline, so --update cannot admit a change. Only the owner lifts the freeze.
const FROZEN_UI_TREE = '113f580a5b670d651f26cd9f2792c6b1cce5ce8d';
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const uiTree = git('write-tree', '--prefix=packages/ui/');
const uiDirty = git('ls-files', '--modified', '--others', '--exclude-standard', '--', 'packages/ui'); // the staged state is in the tree
if (uiTree !== FROZEN_UI_TREE || uiDirty) {
  console.error('FROZEN  packages/ui (@abmex/ui) was changed. It takes no change of any kind; port what you need to packages/ui-v2.');
  if (uiTree !== FROZEN_UI_TREE) console.error(`        tree is ${uiTree}, frozen at ${FROZEN_UI_TREE}`);
  if (uiDirty) console.error(uiDirty.replace(/^/gm, '        '));
  console.error('        Restore it: git restore --source=origin/development --staged --worktree -- packages/ui');
  process.exit(1);
}

const baseline = JSON.parse(readFileSync(BASELINE, 'utf8'));
const worse = [];
const better = [];
for (const rule of Object.keys(RULES)) {
  const now = current[rule];
  const was = baseline[rule] ?? {};
  for (const file of new Set([...Object.keys(now), ...Object.keys(was)])) {
    const a = was[file] ?? 0;
    const b = now[file] ?? 0;
    if (b > a) worse.push(`${rule}: ${file} has ${b}, baseline allows ${a}`);
    if (b < a) better.push(`${rule}: ${file} has ${b}, baseline still says ${a}`);
  }
}
for (const line of worse) console.error(`NEW VIOLATION  ${line}`);
for (const line of better) console.error(`TIGHTEN        ${line}`);
if (worse.length) console.error('\nFix the new violations. The baseline is not edited to admit them.');
else if (better.length) console.error('\nViolations were fixed. Run: node scripts/check-governance.mjs --update');
else console.log('governance ratchet: no change against baseline');
process.exit(worse.length || better.length ? 1 : 0);
