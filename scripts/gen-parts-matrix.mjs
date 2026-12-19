#!/usr/bin/env node
// Writes docs/verification/parts.md from primary sources: the installed react-aria-components,
// the ui-v2 sources and story modules, the React Aria docs anatomy (docs/verification/parts.anatomy.json,
// captured from the React Aria docs MCP), the docs page apps/storybook/src/docs/ContextsAndUtilities.mdx and,
// with --index, a Storybook index.json to check every id against.
// Run from the repository root.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';

function Usage() {
  console.log(`Usage: node scripts/gen-parts-matrix.mjs [options]

  -a, --anatomy <file>      docs anatomy capture (default docs/verification/parts.anatomy.json)
  -i, --index <file|url>    Storybook index.json to verify every story id against
                            (a dev server's /index.json, or apps/storybook/storybook-static/index.json)
  -o, --out <file>          matrix to write (default docs/verification/parts.md)
  -d, --date <YYYY-MM-DD>   date the package exports, sources and ids were read (default today)
  -h, --help                show this text`);
}
const { values: args } = parseArgs({
  options: {
    anatomy: { type: 'string', short: 'a', default: 'docs/verification/parts.anatomy.json' },
    index: { type: 'string', short: 'i' },
    out: { type: 'string', short: 'o', default: 'docs/verification/parts.md' },
    date: { type: 'string', short: 'd', default: new Date().toISOString().slice(0, 10) },
    help: { type: 'boolean', short: 'h', default: false },
  },
});
if (args.help) { Usage(); process.exit(0); }

const require = createRequire(path.resolve('apps/storybook') + '/');
const RAC = require('react-aria-components');
const racDir = path.dirname(fs.realpathSync(require.resolve('react-aria-components/package.json')));
const ver = (p) => require(p + '/package.json').version;
const all = Object.keys(RAC);
const isContext = (n) => n.endsWith('Context') && !n.startsWith('use');
const isHook = (n) => /^use[A-Z]/.test(n);
/** Capitalised values that are not contexts: components, classes and constants. */
const names = all.filter((k) => /^[A-Z]/.test(k) && !isContext(k));
const others = all.filter((k) => !names.includes(k));

// .d.ts evidence
const dts = fs.readFileSync(racDir + '/dist/types/exports/index.d.ts', 'utf8').split('\n');
const dtsOf = (n) => {
  const i = dts.findIndex((l) => /^export \{/.test(l) && new RegExp(`[{,]\\s*(?:\\w+ as )?${n.replace('$', '\\$')}\\s*[,}]`).test(l));
  if (i < 0) throw new Error('no dts ' + n);
  return `index.d.ts:${i + 1} ← \`${dts[i].match(/from '([^']+)'/)[1]}\``;
};

// docs anatomy
const anatomy = JSON.parse(fs.readFileSync(args.anatomy));
const docsOf = (n) => {
  const b = n.replace('UNSTABLE_', ''); const out = [];
  for (const [page, { tags, heads }] of Object.entries(anatomy)) {
    const a = tags.some((t) => t.replace(/\[.*/, '') === b), h = heads.includes(b);
    if (a || h) out.push(`${page} (${[a && 'anatomy', h && 'API table'].filter(Boolean).join(', ')})`);
  }
  return out;
};

// ui-v2 sources and story titles
const SRC = 'packages/ui-v2/src';
const storyTitles = [];
for (const area of ['components', 'experimental', 'hooks']) for (const folder of fs.readdirSync(`${SRC}/${area}`)) {
  if (!fs.statSync(`${SRC}/${area}/${folder}`).isDirectory()) continue;
  for (const file of fs.readdirSync(`${SRC}/${area}/${folder}`).filter((f) => f.endsWith('.stories.tsx'))) {
    const title = /title: '(ABMEX\/UI-v2\/[^']+)'/.exec(fs.readFileSync(`${SRC}/${area}/${folder}/${file}`, 'utf8'))?.[1];
    if (title) storyTitles.push(title);
  }
}
const idFor = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
let indexIds = null;
if (args.index) {
  const raw = /^https?:/.test(args.index) ? await (await fetch(args.index)).text() : fs.readFileSync(args.index, 'utf8');
  indexIds = new Set(Object.keys(JSON.parse(raw).entries));
}
const titles = [...new Set(storyTitles)].filter((t) => !t.startsWith('ABMEX/UI-v2/Hooks/'));
const hookTitles = new Set(storyTitles.filter((t) => t.startsWith('ABMEX/UI-v2/Hooks/')));
const short = (t) => t.replace('ABMEX/UI-v2/Experimental/', '').replace('ABMEX/UI-v2/', '');
const byShort = Object.fromEntries(titles.map((t) => [short(t), t]));
const checked = (id) => { if (indexIds && !indexIds.has(`${id}--docs`)) throw new Error('id not in the Storybook index: ' + id); return id; };
const idOf = (s) => checked(idFor(byShort[s]));
const paths = Object.keys(byShort);
const parts = JSON.parse(fs.readFileSync(`${SRC}/contract/__tests__/parts/parts.json`));
const noStory = JSON.parse(fs.readFileSync(`${SRC}/contract/__tests__/parts/rac-declined.json`));

// The docs page that shows the exports with nothing to render: every context (listed from the package when the
// page renders) and the names at the head of each item of its Utilities list (same rule as
// packages/ui-v2/src/contract/__tests__/utilities-page.ts).
const PAGE = 'apps/storybook/src/docs/ContextsAndUtilities.mdx';
const pageText = fs.readFileSync(PAGE, 'utf8');
const pageTitle = /<Meta title="([^"]+)"/.exec(pageText)[1];
const pageId = idFor(pageTitle);
if (indexIds && !indexIds.has(`${pageId}--docs`)) throw new Error('docs page not in the Storybook index: ' + pageId);
const pageLists = new Set((pageText.split('\n## Utilities\n')[1] ?? '').split('\n').filter((l) => l.startsWith('- `')).flatMap((l) => [...l.slice(0, l.indexOf(': ')).matchAll(/`(\w+)`/g)].map((m) => m[1])));
if (!/<ContextList \/>/.test(pageText)) throw new Error('the docs page no longer renders <ContextList />');
const onPage = (n) => isContext(n) || pageLists.has(n);
const PAGE_CELL = `Contexts and utilities page (\`${pageId}\`)`;

const dirOf = (root) => (fs.existsSync(`${SRC}/components/${root}`) ? `components/${root}` : `experimental/${root}`);
const linesOf = (f) => fs.readFileSync(`${SRC}/${f}`, 'utf8').split('\n');
const find = (f, re) => { const i = linesOf(f).findIndex((l) => re.test(l)); return i < 0 ? null : `${f}:${i + 1}`; };
const fallbacks = [];
function implOf(p) { // p: 'Root' or 'Root/Label'
  const [root, label] = p.split('/'); const dir = dirOf(root); const main = `${dir}/${root}.tsx`;
  if (!fs.existsSync(`${SRC}/${main}`)) { // a folder that only re-exports RAC's objects: index.ts and stories
    const name = label ? parts[root][label] : root;
    const at = find(`${dir}/index.ts`, new RegExp(`^export \\{[^}]*\\b${name}\\b`));
    if (!at) throw new Error(`${name} is not exported by ${dir}/index.ts`);
    return [name, `${at} (RAC's, re-exported unchanged)`];
  }
  if (!label) return [root, find(main, new RegExp(`^export (const|function) ${root}\\b`)) ?? find(main, new RegExp(`\\b${root}\\b.*=`)) ?? main];
  const exp = parts[root][label];
  if (!exp.includes('.')) return [exp, find(main, new RegExp(`^export .*\\b${exp}\\b`)) ?? find(`${dir}/index.ts`, new RegExp(`^export .*\\b${exp}\\b`))];
  const [owner, key] = exp.split('.'); const ownerFile = fs.existsSync(`${SRC}/${dir}/${owner}.tsx`) ? `${dir}/${owner}.tsx` : main;
  const code = (re) => (l) => !/^\s*(\/\/|\*|\/\*\*?\s*$)/.test(l) && re.test(l);
  const findCode = (f, re) => { const i = linesOf(f).findIndex(code(re)); return i < 0 ? null : `${f}:${i + 1}`; };
  const partRe = new RegExp(`partOf<[^(]*\\(usePart, [^,]+, '${key}'`), keyRe = new RegExp(`^\\s*(/\\*\\*.*\\*/\\s*)?${key}\\s*[:,]`), fnRe = new RegExp(`function ${key}\\(`), anyRe = new RegExp(`[{,]\\s*${key}\\s*[:,}]`);
  const text = linesOf(ownerFile).join('\n');
  const shared = /dateFieldParts\(/.test(text) ? 'components/DateField/DateField.tsx' : /calendarParts\(/.test(text) ? 'components/Calendar/Calendar.tsx' : null;
  let at = findCode(ownerFile, partRe) ?? findCode(ownerFile, keyRe) ?? findCode(ownerFile, fnRe) ?? (shared && (findCode(shared, partRe) ?? findCode(shared, keyRe) ?? findCode(shared, fnRe) ?? findCode(shared, anyRe))) ?? findCode(ownerFile, anyRe);
  if (!at) { fallbacks.push(p + ' ' + exp); at = ownerFile; }
  return [exp, at];
}

// Where ui-v2 exports a name: the statement in an entry file (a folder index, utilities.ts or the root index).
const entryFiles = [
  ...['components', 'experimental', 'hooks'].flatMap((area) => fs.readdirSync(`${SRC}/${area}`).filter((f) => fs.existsSync(`${SRC}/${area}/${f}/index.ts`)).map((f) => `${area}/${f}/index.ts`)),
  'utilities.ts', 'index.ts',
];
const entryLines = entryFiles.map((f) => [f, linesOf(f)]);
function exportOf(n) {
  const named = new RegExp(`^export (?:const ${n.replace('$', '\\$')}\\b|\\{[^}]*(?:^|[{,\\s])(?:\\w+ as )?${n.replace('$', '\\$')}\\s*[,}])`);
  for (const [f, lines] of entryLines) {
    const i = lines.findIndex((l) => named.test(l) && !/^export type/.test(l));
    if (i >= 0) return `${f}:${i + 1}${/from '([^']+)'/.test(lines[i]) ? ` ← \`${lines[i].match(/from '([^']+)'/)[1]}\`` : ''}`;
  }
  return null;
}
const cell = (s) => String(s).replace(/\|/g, '\\|');

// ---- Table A: capitalised values
const rowsA = []; const used = new Set(); const tally = { covered: 0, page: 0, declined: 0 };
for (const n of names) {
  const b = n.replace('UNSTABLE_', '');
  const ps = paths.filter((p) => p.split('/').at(-1) === b).sort((x, y) => x.split('/').length - y.split('/').length || x.localeCompare(y));
  const docs = docsOf(n).join('; ') || 'in no anatomy block or API table';
  if (ps.length) {
    tally.covered++; ps.forEach((p) => used.add(p));
    const impl = ps.map((p) => { const [e, at] = implOf(p); return `\`${e}\` ${at}`; });
    const kinds = [ps.some((p) => !p.includes('/')) && 'root', ps.some((p) => p.includes('/')) && `${ps.filter((p) => p.includes('/')).length} child`].filter(Boolean).join(' + ');
    rowsA.push(`| \`${n}\` | ${dtsOf(n)} | ${docs} | ${impl.join('<br>')} | ${ps.map((p) => `\`${idOf(p)}\``).join('<br>')} | covered (${kinds}) |`);
  } else {
    const at = exportOf(n);
    if (at && onPage(n)) {
      if (n in noStory) throw new Error(`${n} is exported and on the docs page, yet listed in rac-declined.json`);
      tally.page++;
      rowsA.push(`| \`${n}\` | ${dtsOf(n)} | ${docs} | \`${n}\` ${at} | ${PAGE_CELL} | covered (docs page: nothing to render) |`);
      continue;
    }
    const reason = noStory[n];
    if (!reason?.trim()) throw new Error(`${n} has no story, is not ${at ? 'on the docs page' : 'exported'} and has no reason in rac-declined.json`);
    if (at) throw new Error(`${n}: declined but exported at ${at}`);
    tally.declined++;
    rowsA.push(`| \`${n}\` | ${dtsOf(n)} | ${docs} | none | none | declined: ${cell(reason)} |`);
  }
}

// ---- Table A2: contexts, lower-case values and hooks
const rowsA2 = []; const tally2 = { context: 0, value: 0, hook: 0, withStory: 0, page: 0 };
for (const n of others) {
  const kind = isContext(n) ? 'context' : isHook(n) ? 'hook' : 'value';
  tally2[kind]++;
  const at = exportOf(n);
  if (!at) throw new Error(`${n} is not exported by an entry file`);
  const title = kind === 'hook' ? `ABMEX/UI-v2/Hooks/${n}` : titles.find((t) => t.split('/').at(-1) === n);
  const has = kind === 'hook' ? hookTitles.has(title) : Boolean(title);
  if (has) tally2.withStory++;
  else if (onPage(n)) tally2.page++;
  else throw new Error(`${n} (${kind}) has no story and is not on the docs page`);
  rowsA2.push(`| \`${n}\` | ${kind} | ${dtsOf(n)} | ${at} | ${has ? `\`${checked(idFor(title))}\`` : PAGE_CELL} |`);
}

// ---- Table B: docs anatomy
const altRoot = { Modal: ['Modal', 'Dialog'], PreviewTrigger: ['Popover'], Toast: ['Toast'] };
const rowsB = []; const statB = {};
for (const [page, { tags }] of Object.entries(anatomy)) {
  if (!tags.length) continue;
  const roots = altRoot[page] ?? [page];
  for (const t of tags) {
    const [, name, slot] = t.match(/^(\w+)(?:\[slot=(\w+)\])?$/); const el = `<${name}${slot ? ` slot="${slot}"` : ''}>`;
    const cand = slot ? slot[0].toUpperCase() + slot.slice(1) : name;
    let p = null, status;
    if (!slot && roots.includes(name) && byShort[name]) { p = name; status = 'covered (root)'; }
    if (!p) for (const r of roots) if (byShort[`${r}/${cand}`]) { p = `${r}/${cand}`; status = 'covered (child)'; break; }
    if (!p && !slot) { const c = paths.filter((x) => x.endsWith('/' + name)); if (c.length && !byShort[name]) { p = c[0]; status = `covered (child of ${c[0].split('/')[0]})`; } }
    if (!p && byShort[name]) { p = name; status = slot ? `standalone: the ABMEX ${name} with RAC's \`slot="${slot}"\`; ${roots[0]} has no dot part for it (contract section 5: a dot part exists only where the compound composes the component)` : 'covered (standalone root, CCC-6)'; }
    if (p) { used.add(p); const [e, at] = implOf(p); rowsB.push(`| ${page} | \`${el}\` | \`${e}\` ${at} | \`${idOf(p)}\` | ${status} |`); }
    else {
      const k = names.find((key) => key.replace('UNSTABLE_', '') === name); if (!k) throw new Error(`unresolved ${page} ${t}`);
      const at = exportOf(k);
      if (at && onPage(k)) { status = 'covered (docs page)'; rowsB.push(`| ${page} | \`${el}\` | \`${k}\` ${at} | ${PAGE_CELL} | ${status} |`); }
      else if (!at && noStory[k]) { status = 'declined'; rowsB.push(`| ${page} | \`${el}\` | none | none | declined: see \`${k}\` in section 1 |`); }
      else throw new Error(`unresolved ${page} ${t}`);
    }
    const key = status.split(/[:(]/)[0].trim(); statB[key] = (statB[key] ?? 0) + 1;
  }
}

// ---- Table C: children not named by RAC
const children = paths.filter((p) => p.includes('/'));
const extra = children.filter((p) => !used.has(p));
const rowsC = extra.map((p) => { const [e, at] = implOf(p); return `| \`${e}\` | ${at} | \`${idOf(p)}\` |`; });
const rootsAll = paths.filter((p) => !p.includes('/')); const withKids = rootsAll.filter((r) => children.some((c) => c.startsWith(r + '/')));
const pagesWithAnatomy = Object.entries(anatomy).filter(([, v]) => v.tags.length).length;
const idSource = args.index
  ? `ids built from each story module's \`title\` and checked against the Storybook index \`${args.index}\` (${indexIds.size} entries)`
  : "ids built from each story module's `title` (Storybook's id rule: lower case, every run of other characters a hyphen); not checked against a running Storybook in this run";

const md = `# Verification: React Aria Components exports and parts in @abmex/ui-v2 and its sidebar

Scope \`parts\` of the API evidence phase (owner directive 2026-12-10), corrected after the independent audit (\`independent-audit.md\`, D1 to D6 and D10; its section "Resolution (2026-12-12)" says what closed each). Every row is drawn from a primary source; nothing is from memory. The React Aria docs anatomy was read on **2026-12-10** (\`parts.anatomy.json\`); the package exports, the ui-v2 sources and the story ids were read on **${args.date}**. This file is generated: \`node scripts/gen-parts-matrix.mjs\` (\`--help\` lists the options).

| Source | Version | How it was read |
|---|---|---|
| \`react-aria-components\` | ${ver('react-aria-components')} | \`Object.keys(require('react-aria-components'))\` from \`apps/storybook\` (**${all.length}** value exports, all scanned), and \`dist/types/exports/index.d.ts\` |
| \`react-aria\` | ${ver('react-aria')} | installed with it; its exports are held by \`exports-coverage.test.ts\`, not listed here |
| React Aria docs | \`@react-aria/mcp\` 1.2.1 | \`list_react_aria_pages\` (216 pages), then \`get_react_aria_page_info\` and \`get_react_aria_page {section_name: "API"}\` for all ${Object.keys(anatomy).length} component pages that have an API section; stored in \`docs/verification/parts.anatomy.json\` |
| Storybook | ${ver('storybook')} | ${idSource}: ${titles.length} \`abmex-ui-v2-*\` component entries (the \`abmex-ui-v2-hooks-*\` entries are the hooks matrices' scope) |

The 1.23.0 docs have no section named "Anatomy". Each component page opens its **API** section with the anatomy as a \`tsx\` block, followed by one props table per part; "anatomy" below means that block and "API table" a \`###\` heading of that section.

## Counts

- RAC value exports: **${all.length}**. Capitalised and not a context (components, classes, constants; section 1): **${names.length}**. Contexts: **${tally2.context}**; lower-case values: **${tally2.value}**; hooks: **${tally2.hook}** (section 1b).
- Exported by ui-v2: **${all.length - tally.declined}** of ${all.length}, each the RAC object, an ABMEX wrapper of the same name or a dot part. Not exported: **${tally.declined}**${tally.declined ? ', each with its governing rule' : ''}. Held by \`packages/ui-v2/src/contract/exports-coverage.test.ts\`, which lists the exports of the installed package at test time and compares each object.
- Owner ruling 2026-12-12: everything ui-v2 exports is visible under ABMEX/UI-v2. An export that renders something has a story of its own RAC name; one with nothing to render (a context, class, provider, constant or function) has a line on the docs page \`${pageTitle}\` (\`${PAGE}\`, Storybook id \`${pageId}\`). The Storybook column of every row says which of the two covers it.
- Section 1 (${names.length}): covered by a story: **${tally.covered}**. Covered by the docs page: **${tally.page}**. Not exported, with a rule (\`rac-declined.json\`): **${tally.declined}**. Covered by neither: **0** (the generator stops on one).
- Section 1b (${others.length}): covered by a story: **${tally2.withStory}** (the hooks, under ABMEX/UI-v2/Hooks). Covered by the docs page: **${tally2.page}** (the ${tally2.context} contexts, which the page lists from the installed package when it renders, and ${tally2.page - tally2.context} lower-case values named in its Utilities list). Covered by neither: **0**.
- ABMEX/UI-v2 sidebar: **${rootsAll.length} roots**, **${children.length} child entries** under **${withKids.length}** of them. ${rootsAll.length - withKids.length} roots have no subcomponents (single-element components: their folder exports no part, which \`stories.test.tsx\` checks).
- Docs anatomy elements scanned (${pagesWithAnatomy} pages with an anatomy block): **${rowsB.length}**. ${Object.entries(statB).map(([k, v]) => `${k}: ${v}`).join('; ')}.
- Child entries that document an ABMEX-only part (no RAC element of that name or slot): ${extra.length}, listed last.

Kept true by two tests in \`pnpm test\`. \`exports-coverage.test.ts\` fails when a RAC or react-aria value export is not in ui-v2 as the same object, a recorded wrapper or part, or a declined name with its rule. \`parts-coverage.test.ts\` fails when a capitalised RAC export has neither a story of its name, nor (being exported by ui-v2) a line on the docs page, nor a reason in \`packages/ui-v2/src/contract/__tests__/parts/rac-declined.json\`; and when a name in that file is exported by ui-v2, has a story or is no longer a RAC export. \`stories.test.tsx\` checks the other direction: every part a ui-v2 folder exports has a child story whose component is that part.

File paths in the ui-v2 columns are under \`packages/ui-v2/src/\`; \`.d.ts\` paths under \`react-aria-components/dist/types/exports/\`.

## 1. Every capitalised RAC value export that is not a context

\`(RAC's, re-exported unchanged)\` marks a folder with no component file of its own: its \`index.ts\` re-exports RAC's object and its stories show it.

| RAC export | Export evidence (.d.ts) | React Aria docs page (section API) | ui-v2 export or part (file:line) | Covered in Storybook by | Status |
|---|---|---|---|---|---|
${rowsA.join('\n')}

## 1b. Every other RAC value export: contexts, lower-case values and hooks

All are RAC's own objects re-exported under the same name. The contexts sit in the index of the component folder they configure, so \`<XContext.Provider>\`, \`useContextProps\` and \`useSlottedContext\` work with the ABMEX components (\`components/Button/Button.context.test.tsx\`).

| RAC export | Kind | Export evidence (.d.ts) | ui-v2 re-export (file:line ← module) | Covered in Storybook by |
|---|---|---|---|---|
${rowsA2.join('\n')}

## 2. Every element of every docs anatomy

One row per element of each page's anatomy block, slots included. An element RAC routes through a slot is a child entry named for the slot (contract section 5, part names).

| Docs page | Anatomy element | ui-v2 part (file:line) | Covered in Storybook by | Status |
|---|---|---|---|---|
${rowsB.join('\n')}

## 3. Child entries for ABMEX-only parts

Parts ui-v2 adds that no RAC export or anatomy element names; each has a child entry all the same.

| ui-v2 part | file:line | Storybook id |
|---|---|---|
${rowsC.join('\n')}
`;
fs.mkdirSync(path.dirname(args.out), { recursive: true });
fs.writeFileSync(args.out, md);
console.log({ all: all.length, names: names.length, ...tally, ...tally2, rowsB: rowsB.length, statB, extra: extra.length, roots: rootsAll.length, children: children.length, withKids: withKids.length });
if (fallbacks.length) console.log('part lines not found, file cited instead:', fallbacks);
