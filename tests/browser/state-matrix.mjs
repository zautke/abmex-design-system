#!/usr/bin/env node
// State-matrix comparison: every ui-v2 recipe (every *Variants export, every
// variant combination, every slot) of a BEFORE revision (its packages/ui-v2/src
// and phosphor.tailwind.css) vs the working tree (with the React Aria layer), rendered
// in headless Chrome with every combination of the state attributes the recipe
// mentions; compares getComputedStyle of the element and its ::before/::after.
import { createServer } from 'vite';
import { execSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';

function Usage() {
  console.log(`Usage: node tests/browser/state-matrix.mjs [-h|--help] -b|--before <git rev> [-o|--out <report.txt>]
  -b, --before <rev>   revision whose recipes and phosphor.tailwind.css are the baseline
  -o, --out <file>     write every difference to <file>`);
}
const argv = process.argv.slice(2); let out = null, rev = null;
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '-h' || argv[i] === '--help') { Usage(); process.exit(0); }
  else if (argv[i] === '-o' || argv[i] === '--out') out = argv[++i];
  else if (argv[i] === '-b' || argv[i] === '--before') rev = argv[++i];
  else { Usage(); process.exit(2); }
}
if (!rev) { Usage(); process.exit(2); }
const root = resolve('.');
const { compile } = await import(createRequire(realpathSync('node_modules/@tailwindcss/vite/package.json')).resolve('@tailwindcss/node'));
const pkg = join(root, 'packages/ui-v2');
const themes = join(root, 'packages/themes/src/phosphor');
// The baseline lives beside src so its package imports resolve; removed at exit.
const OLD_SRC = '.state-matrix-before', OLD_THEME = '.state-matrix-before.tailwind.css';
rmSync(join(pkg, OLD_SRC), { recursive: true, force: true });
mkdirSync(join(pkg, OLD_SRC));
execSync(`git archive ${rev} packages/ui-v2/src | tar -x --strip-components=3 -C ${join(pkg, OLD_SRC)}`);
writeFileSync(join(themes, OLD_THEME), execSync(`git show ${rev}:packages/themes/src/phosphor/phosphor.tailwind.css`));
process.on('exit', () => { rmSync(join(pkg, OLD_SRC), { recursive: true, force: true }); rmSync(join(themes, OLD_THEME), { force: true }); });
const server = await createServer({ root: pkg, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true } });

function combos(variants) {
  let list = [{}];
  for (const [k, vals] of Object.entries(variants ?? {})) {
    const next = [];
    for (const c of list) for (const v of Object.keys(vals)) next.push({ ...c, [k]: v === 'true' ? true : v === 'false' ? false : v });
    list = next;
  }
  return list;
}
async function recipes(dir) {
  const result = new Map();
  for (const group of ['components', 'experimental']) {
    for (const name of readdirSync(join(pkg, dir, group))) {
      const file = join(pkg, dir, group, name, `${name}.tsx`);
      let mod;
      try { readFileSync(file); mod = await server.ssrLoadModule(file); } catch { continue; }
      for (const [exp, fn] of Object.entries(mod)) {
        if (!exp.endsWith('Variants') || typeof fn !== 'function') continue;
        for (const combo of combos(fn.variants)) {
          const r = fn(combo);
          if (r == null || (typeof r !== 'string' && typeof r !== 'object')) continue;
          const parts = typeof r === 'string' ? { base: r } : Object.fromEntries(Object.entries(r).map(([s, f]) => [s, f()]));
          for (const [slot, cls] of Object.entries(parts)) result.set(`${name}.${exp}${JSON.stringify(combo)}.${slot}`, cls ?? '');
        }
      }
    }
  }
  return result;
}
const OLD = await recipes(OLD_SRC);
const NEW = await recipes('src');
await server.close();

// state vocabulary: plugin name -> attribute
const BOOL = { hover: 'hovered', focus: 'focused', 'focus-visible': 'focus-visible', 'focus-within': 'focus-within', pressed: 'pressed', selected: 'selected',
  disabled: 'disabled', invalid: 'invalid', current: 'current', unavailable: 'unavailable', 'outside-month': 'outside-month', 'selection-start': 'selection-start',
  'selection-end': 'selection-end', 'drop-target': 'drop-target', dragging: 'dragging', resizing: 'resizing', pending: 'pending', open: 'open', expanded: 'expanded',
  indeterminate: 'indeterminate', 'allows-sorting': 'allows-sorting', empty: 'empty', 'placeholder-shown': 'placeholder', completed: 'completed' };
const ATTRS = new Set(Object.values(BOOL));
const ENUM = { orientation: ['horizontal', 'vertical'], type: ['literal'], position: ['top', 'bottom', 'left', 'right'], placement: ['top', 'bottom', 'left', 'right'] };
function states(cls) {
  const bools = new Set(), enums = new Set();
  for (const tok of cls.split(/\s+/)) {
    for (const v of tok.split(':').slice(0, -1)) {
      const name = v.replace(/^(group|in|not|peer)-/, '');
      let m;
      if ((m = /^data-\[([a-z-]+)(=|\])/.exec(name))) { if (ENUM[m[1]]) enums.add(m[1]); else if (ATTRS.has(m[1])) bools.add(m[1]); }
      else if ((m = /^data-([a-z-]+)$/.exec(name)) && ATTRS.has(m[1])) bools.add(m[1]);
      else if (BOOL[name]) bools.add(BOOL[name]);
      else if ((m = /^(orientation|type|placement)-/.exec(name))) enums.add(m[1]);
    }
  }
  return { bools: [...bools].sort(), enums: [...enums].sort() };
}
const keys = [...new Set([...OLD.keys(), ...NEW.keys()])].sort();
const missing = keys.filter((k) => !OLD.has(k) || !NEW.has(k));
const cases = [];
for (const k of keys) {
  if (!OLD.has(k) || !NEW.has(k)) continue;
  const a = states(OLD.get(k)), b = states(NEW.get(k));
  const bools = [...new Set([...a.bools, ...b.bools])].sort(), enums = [...new Set([...a.enums, ...b.enums])].sort();
  if (bools.length > 10) throw new Error(`${k}: ${bools.length} states`);
  let sets = [];
  for (let m = 0; m < 1 << bools.length; m++) sets.push(Object.fromEntries(bools.filter((_, i) => m & (1 << i)).map((s) => [`data-${s}`, ''])));
  for (const e of enums) sets = sets.flatMap((s) => [s, ...ENUM[e].map((v) => ({ ...s, [`data-${e}`]: v }))]);
  // RAC invariants (react-aria 3.54): useHover/usePress are off on a disabled element; a calendar
  // cell is data-invalid only when selected or disabled (useCalendarCell: isInvalid && !isDisabled -> selected).
  const possible = (s) => !(('data-disabled' in s) && ('data-hovered' in s || 'data-pressed' in s))
    && !(/Calendar\./.test(k) && 'data-invalid' in s && !('data-selected' in s) && !('data-disabled' in s));
  for (const s of sets) if (possible(s)) cases.push({ k, attrs: s });
}
async function css(entry, classes) {
  const c = await compile(entry, { base: themes, onDependency() {} });
  return c.build([...new Set(classes.flatMap((x) => x.split(/\s+/)).filter(Boolean))]);
}
const oldCss = await css(`@import "tailwindcss";\n@import "./${OLD_THEME}";`, [...OLD.values()]);
const newCss = await css('@import "tailwindcss";\n@import "./phosphor.tailwind.css";\n@import "./react-aria.tailwind.css";', [...NEW.values()]);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const run = async (style, map) => {
  const page = await browser.newPage();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'hover' }, { name: 'pointer', value: 'fine' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await page.setContent(`<!doctype html><html><head><style>${style}</style></head><body><div id="host"></div></body></html>`);
  const res = {};
  for (const mode of ['dark', 'light']) {
    res[mode] = await page.evaluate(({ cases, map, mode }) => {
      document.documentElement.setAttribute('data-mode', mode);
      const host = document.getElementById('host');
      const props = [...getComputedStyle(document.body)].filter((p) => !p.startsWith('--'));
      return cases.map(({ k, attrs }) => {
        host.innerHTML = '';
        const parent = host.appendChild(document.createElement('div'));
        // Parts rendered on plain elements (no RAC state, no data-rac): CodeBlock's group, ThemeEditor's row.
        const plain = /^(CodeBlock\.codeBlockVariants\{\}\.copy|ThemeEditor\.themeEditorVariants\{\}\.row)$/.test(k);
        parent.className = 'group'; if (!plain) parent.setAttribute('data-rac', '');
        const el = parent.appendChild(document.createElement('div'));
        el.className = map[k]; if (!plain) el.setAttribute('data-rac', '');
        for (const [n, v] of Object.entries(attrs)) { parent.setAttribute(n, v); el.setAttribute(n, v); }
        return [null, '::before', '::after'].map((p) => { const cs = getComputedStyle(el, p); return props.map((q) => `${q}=${cs.getPropertyValue(q)}`).join('\n'); });
      });
    }, { cases, map, mode });
  }
  await page.close();
  return res;
};
const before = await run(oldCss, Object.fromEntries(OLD));
const after = await run(newCss, Object.fromEntries(NEW));
await browser.close();

const lines = [];
let values = 0;
for (const mode of ['dark', 'light']) cases.forEach((c, i) => {
  [0, 1, 2].forEach((p) => {
    const x = before[mode][i][p].split('\n'), y = after[mode][i][p].split('\n');
    values += x.length;
    x.forEach((v, j) => { if (v !== y[j]) lines.push(`${mode} ${c.k}${['', '::before', '::after'][p]} [${Object.entries(c.attrs).map(([n, v]) => v ? `${n}=${v}` : n).join(' ')}] ${v} -> ${y[j].split('=').slice(1).join('=')}`); });
  });
});
const summary = `recipes ${keys.length} (unpaired ${missing.length}: ${missing.join(', ')}), cases ${cases.length} x 2 modes, values ${values}, differences ${lines.length}`;
console.log(summary);
if (out) writeFileSync(out, [summary, ...lines].join('\n') + '\n');
for (const l of lines.slice(0, 80)) console.log(l);
