#!/usr/bin/env node
// Generates the counts and the per-story matrix of docs/verification/codeblocks.md from the
// built Storybook, so that every `type: "story"` entry of its index is a row and the counts
// are the index's own. Inputs:
//   - apps/storybook/storybook-static/index.json            (pnpm build-storybook)
//   - apps/storybook/storybook-static/manifests/components.json (the same build)
//   - the evidence report of the code-snippet check, run over that build:
//       node tests/browser/storybook-controls.test.mjs --report <file>
// The check decides each story's status (its snippet, the problem it found, the long-snippet
// reason); this script only tabulates it, and never marks a story covered that the report
// does not hold. The text of the document outside the generated block is kept as written.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const STATIC = join(ROOT, 'apps', 'storybook', 'storybook-static');

function Usage() {
  console.log(`Usage: node scripts/generate-codeblocks-matrix.mjs -r <report.json> [options]

  -r, --report <file>    evidence report written by
                         node tests/browser/storybook-controls.test.mjs --report <file>   (required)
  -i, --index <file>     built story index (default apps/storybook/storybook-static/index.json)
  -m, --manifest <file>  built components manifest
                         (default apps/storybook/storybook-static/manifests/components.json)
  -o, --out <file>       document to update (default docs/verification/codeblocks.md)
  -c, --check            write nothing; exit 1 if the document's generated block is not current
  -h, --help             this text`);
}

const { values } = parseArgs({
  options: {
    report: { type: 'string', short: 'r' },
    index: { type: 'string', short: 'i', default: join(STATIC, 'index.json') },
    manifest: { type: 'string', short: 'm', default: join(STATIC, 'manifests', 'components.json') },
    out: { type: 'string', short: 'o', default: join(ROOT, 'docs', 'verification', 'codeblocks.md') },
    check: { type: 'boolean', short: 'c' },
    help: { type: 'boolean', short: 'h' },
  },
});
if (values.help) { Usage(); process.exit(0); }
if (!values.report) { Usage(); process.exit(2); }

const START = '<!-- generated: scripts/generate-codeblocks-matrix.mjs (start) -->';
const END = '<!-- generated: scripts/generate-codeblocks-matrix.mjs (end) -->';

const read = (file) => JSON.parse(readFileSync(resolve(file), 'utf8'));
const entries = Object.values(read(values.index).entries);
const components = new Set(Object.keys(read(values.manifest).components));
const report = read(values.report);
if (report.filter) {
  console.error(`The report covers only stories matching "${report.filter}": run the check without --filter.`);
  process.exit(1);
}

/** The sidebar group a title belongs to: its first two segments under ABMEX, else its first. */
const groupOf = (title) => {
  const [first, second] = title.split('/');
  return first === 'ABMEX' ? `${first}/${second}` : first;
};

const stories = entries.filter((entry) => entry.type === 'story');
const docs = entries.filter((entry) => entry.type === 'docs');

/** One story's row: what the check read in its Code panel, and what it concluded. */
function rowOf(story) {
  const seen = report.stories[story.id];
  const component = story.id.split('--')[0];
  const lines = seen?.code ? seen.code.trim().split('\n') : [];
  let status;
  if (!seen) status = 'FAILING: not rendered, no evidence in the report';
  else if (seen.negative) status = seen.problem ? `negative fixture: must fail, fails (${seen.problem})` : 'FAILING: negative fixture passed the check';
  else if (seen.problem) status = `FAILING: ${seen.problem}`;
  else if (!seen.controls) status = 'FAILING: no controls';
  else status = seen.longReason ? 'covered (long snippet, reason given in the story)' : 'covered';
  return {
    id: story.id,
    group: groupOf(story.title),
    component: components.has(component) ? component : '-',
    lines: lines.length,
    widest: Math.max(0, ...lines.map((line) => line.length)),
    status,
    negative: !!seen?.negative,
  };
}

const rows = stories.map(rowOf);
const cell = (text) => String(text).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const groups = [...new Set(rows.map((row) => row.group))].sort();
const count = (list, test) => list.filter(test).length;
const tally = (list) => [
  list.length,
  count(list, (row) => row.status.startsWith('covered')),
  count(list, (row) => row.status.startsWith('FAILING')),
  count(list, (row) => row.negative),
];
const failing = rows.filter((row) => row.status.startsWith('FAILING'));
const docsSeen = docs.filter((entry) => report.docs[entry.id]);
const docsFailing = docs.filter((entry) => {
  const seen = report.docs[entry.id];
  return !seen || (seen.negative ? !seen.problem : !!seen.problem);
});

const block = `${START}

## Scope

Items: every \`type: "story"\` entry of the built \`${relative(ROOT, resolve(values.index))}\`: **${stories.length}** stories
(and ${docs.length} Docs pages), the list \`tests/browser/storybook-controls.test.mjs\` derives at run time. The third column
names the story's component in the built components manifest (the source of the Storybook MCP \`docs-list\`); \`-\` means the
manifest has no component of that id (a docs-only, token or check entry).

Evidence: the report of that check, run over the same build (\`--report\`). Its summary lines:

${(report.summary ?? []).map((line) => `- ${line}`).join('\n')}

Docs pages: ${docs.length} in the index, ${docsSeen.length} in the report, ${docsFailing.length} failing${docsFailing.length ? `: ${docsFailing.map((entry) => `\`${entry.id}\``).join(', ')}` : ''}
(a page tagged \`negative-fixture-docs\` must fail, and counts as failing only when it passes).

## Counts per group

| group | stories | covered | failing | negative fixtures |
|---|---|---|---|---|
${groups.map((group) => `| ${group} | ${tally(rows.filter((row) => row.group === group)).join(' | ')} |`).join('\n')}
| **all** | ${tally(rows).join(' | ')} |

${failing.length ? `${failing.length} stories are failing; see their rows.` : 'No story is missing, failing or declined: every row is covered, or a negative fixture that fails as it must.'}

## Per story

| story id | group | components manifest id | lines | widest line | status |
|---|---|---|---|---|---|
${rows.map((row) => `| ${row.id} | ${row.group} | ${row.component} | ${row.lines} | ${row.widest} | ${cell(row.status)} |`).join('\n')}

${END}`;

const out = resolve(values.out);
const text = readFileSync(out, 'utf8');
const from = text.indexOf(START);
const to = text.indexOf(END);
if (from < 0 || to < from) {
  console.error(`${relative(ROOT, out)} has no generated block (${START} ... ${END}).`);
  process.exit(1);
}
const next = `${text.slice(0, from)}${block}${text.slice(to + END.length)}`;
if (values.check) {
  if (next !== text) { console.error(`${relative(ROOT, out)} is not current: run node scripts/generate-codeblocks-matrix.mjs -r <report.json>`); process.exit(1); }
  console.log(`${relative(ROOT, out)} is current: ${stories.length} stories`);
  process.exit(0);
}
writeFileSync(out, next);
console.log(`${relative(ROOT, out)}: ${stories.length} stories, ${failing.length} failing, ${docs.length} docs pages (${docsFailing.length} failing)`);
process.exit(failing.length || docsFailing.length ? 1 : 0);
