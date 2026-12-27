#!/usr/bin/env node
// Every story in the built Storybook shows controls and a code snippet: opens
// each story of apps/storybook/storybook-static in the manager UI, in headless
// Chrome, and fails on any whose Controls panel reads "This story has no
// controls", or whose Code panel is missing, empty, a placeholder ("No code
// available", `<Story />`, an empty fragment) or names a component it cannot
// resolve (a minified `$…$export$…` name, "No Display Name").
// A snippet over MAX_LINES lines fails too, unless the story names why in
// `parameters.longSnippet` (or, for a vendored story it cannot edit,
// `parameters.longSnippets[storyId]` from the preview).
// A snippet must read as formatted code: JSX attributes separated by whitespace,
// and no line past MAX_WIDTH characters that a formatter would wrap (one holding
// two or more attributes or elements).
// Stories tagged `negative-fixture` must fail the code check (they prove it can).
// Every Docs page is opened too, with every "Show code" expanded: its code must
// be the ABMEX CodeBlock (`.abmex-CodeBlock`; Storybook's own highlighter outside
// a story fails), each block must render the same text as its source (no
// stylesheet collapsed its newlines and indents), and docs JSX must be
// formatted. Docs pages tagged `negative-fixture-docs` must fail that check.
// A second test reads the components manifest (the source of the Docs tables and
// the MCP docs tools): no @abmex/ui-v2 component documents a `react-aria-*`
// default, and a documented `className` default is an `abmex-*` identity class.
// Build first: `pnpm build-storybook`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';

function Usage() {
  console.log(`Usage: node tests/browser/storybook-controls.test.mjs [-h|--help] [-j|--jobs <n>] [-f|--filter <text>]

  -j, --jobs <n>       pages checked in parallel (default 4)
  -f, --filter <text>  only stories whose id contains <text> (negative fixtures always run)
  -d, --dump <file>    write every story's Code panel snippet to <file> (JSON, id -> code)
  -r, --report <file>  write the run's evidence to <file> (JSON: per story its snippet, problem and
                       long-snippet reason; per Docs page its problem; the lists and the summary lines),
                       the input of scripts/generate-codeblocks-matrix.mjs
  -h, --help           this text`);
}
const argv = process.argv.slice(2);
const opts = { jobs: 4, filter: '', dump: '', report: '' };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '--help') { Usage(); process.exit(0); }
  else if (a === '-j' || a === '--jobs') opts.jobs = Number(argv[++i]);
  else if (a === '-f' || a === '--filter') opts.filter = argv[++i] ?? '';
  else if (a === '-d' || a === '--dump') opts.dump = argv[++i] ?? '';
  else if (a === '-r' || a === '--report') opts.report = argv[++i] ?? '';
  else { Usage(); process.exit(2); }
}
if (!(opts.jobs > 0)) { Usage(); process.exit(2); }

const root = resolve('apps/storybook/storybook-static');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };

const MAX_LINES = 120;
const MAX_WIDTH = 100;

/** Why a snippet is not formatted like hand-written code, or null. */
function formatProblem(code) {
  // A closing quote or brace straight after a value character, then `name=`: `"People"className="`.
  const runTogether = code.match(/[\w)\]}]["'}][A-Za-z_][\w-]*=["'{]/);
  if (runTogether) return `JSX attributes not separated by whitespace (${runTogether[0]})`;
  for (const line of code.split('\n')) {
    if (line.length <= MAX_WIDTH) continue;
    // A formatter cannot wrap a string, and markup inside one (`value="a <b>c</b>"`) is not an element.
    const bare = line.replace(/(?<=[=\s({[:,])("[^"]*"|'[^']*')/g, '""');
    const attributes = bare.match(/\s[A-Za-z_][\w-]*=["'{]/g)?.length ?? 0;
    const elements = bare.match(/<[A-Za-z]/g)?.length ?? 0;
    if (attributes > 1 || elements > 1) return `a ${line.length}-character line a formatter would wrap: ${line.slice(0, 60)}…`;
  }
  return null;
}

/** Why a Code panel snippet is not real code (or too long without a stated reason), or null when it is fine. */
function codeProblem(text, longReason) {
  const code = (text ?? '').trim();
  const lines = code.split('\n').length;
  if (lines > MAX_LINES && !longReason) return `${lines} lines, over ${MAX_LINES}, and no parameters.longSnippet reason`;
  if (!code) return 'empty';
  if (/^No code available/i.test(code)) return 'placeholder "No code available"';
  if (/^<Story\s*\/>$/.test(code)) return 'placeholder <Story />';
  if (/^<>\s*<\/>$/.test(code) || /^<Fragment\s*\/>$/.test(code)) return 'empty fragment';
  if (/No Display Name/.test(code)) return 'unresolved component name ("No Display Name")';
  if (/\[object Object\]/.test(code)) return 'unprintable prop value ([object Object])';
  if (/function\s*[\w$]*\s*\(\)\s*\{\s*\}/.test(code)) return 'minified function placeholder';
  if (/\$[0-9a-f]{6,}\$(export|var)\$/.test(code)) return 'unresolved component name (bundler-mangled)';
  return formatProblem(code);
}

/**
 * Why a highlighted code block on a Docs page does not read as formatted code,
 * or null. `rendered` is its innerText (what the reader sees), `source` its
 * textContent: they differ when a stylesheet collapses the block's whitespace.
 */
function blockProblem({ rendered, source, jsx }) {
  if (rendered.trim() !== source.trim()) return `renders as "${rendered.trim().slice(0, 60)}…", not as its source text (whitespace collapsed)`;
  return jsx ? formatProblem(source.trim()) : null;
}

test('every story in the built Storybook has controls and a code snippet', async () => {
  const { entries } = JSON.parse(await readFile(join(root, 'index.json'), 'utf8'));
  const all = Object.values(entries).filter((e) => e.type === 'story');
  const negative = new Set(all.filter((e) => e.tags?.includes('negative-fixture')).map((e) => e.id));
  const ids = all.map((e) => e.id).filter((id) => negative.has(id) || id.includes(opts.filter));
  assert.ok(negative.size > 0, 'no story is tagged negative-fixture: the code check is unproven');
  assert.ok(ids.length > 0, 'index.json lists no stories; run pnpm build-storybook');
  const docsId = Object.values(entries).find((e) => e.type === 'docs')?.id;
  assert.ok(docsId, 'index.json lists no Docs page to start from');
  const allDocs = Object.values(entries).filter((e) => e.type === 'docs');
  const negativeDocs = new Set(allDocs.filter((e) => e.tags?.includes('negative-fixture-docs')).map((e) => e.id));
  const docsIds = allDocs.map((e) => e.id).filter((id) => negativeDocs.has(id) || id.includes(opts.filter));
  assert.ok(negativeDocs.size > 0, 'no Docs page is tagged negative-fixture-docs: the code-block check is unproven');

  // Port 0: the OS picks a free port, so the check never collides with a running server.
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    if (path.endsWith('/')) path += 'index.html';
    try {
      const body = await readFile(join(root, path));
      res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  }).listen(0, '0.0.0.0');
  await new Promise((done) => server.once('listening', done));
  const base = `http://localhost:${server.address().port}`;

  // Use installed Chrome; never download a browser during the check.
  const browser = await chromium.launch({ channel: process.env.ABMEX_BROWSER_CHANNEL || 'chrome', headless: true });
  const noControls = [];
  const unrendered = [];
  const noCode = [];
  const snippets = {};
  const report = { filter: opts.filter, stories: {}, docs: {} };
  const caught = [];
  const badBlocks = [];
  const caughtDocs = [];
  let blocksChecked = 0;
  try {
    const queue = [...ids];
    const docsQueue = [...docsIds];
    await Promise.all(Array.from({ length: opts.jobs }, async () => {
      const page = await browser.newPage();
      // Load the manager once, then move between stories inside it as the sidebar
      // does (history plus popstate), waiting for the preview's render event.
      // Start on a Docs page, never a story in the queue: a page started on that
      // story gets no new render event when the queue reaches it, and times out.
      await page.goto(`${base}/?path=/docs/${docsId}`);
      await page.waitForFunction(() => window.__STORYBOOK_ADDONS_CHANNEL__);
      const panel = page.locator('#storybook-panel-root');
      for (let id; (id = queue.shift());) {
        const event = await page.evaluate((storyId) => new Promise((done) => {
          const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
          const events = ['storyRendered', 'storyErrored', 'storyThrewException', 'storyMissing'];
          const timer = setTimeout(() => finish('timeout'), 30_000);
          const handlers = events.map((name) => [name, () => finish(name)]);
          function finish(name) {
            clearTimeout(timer);
            for (const [n, h] of handlers) channel.off(n, h);
            done(name);
          }
          for (const [n, h] of handlers) channel.on(n, h);
          history.pushState(null, '', `?path=/story/${storyId}`);
          window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
        }), id);
        if (event !== 'storyRendered') { unrendered.push(`${id} (${event})`); continue; }
        // The panel's empty state appears 100 ms after it renders, and on a cold
        // first load the args table can arrive later still: poll for up to 3 s.
        let ok = 0;
        for (let tries = 0; tries < 10 && !ok; tries++) {
          await page.waitForTimeout(300);
          ok = await panel.locator('table').count();
        }
        // `controls: { disable: true }` removes the tab itself; name the story instead of waiting for it.
        const controlsTab = panel.getByRole('tab', { name: /^Controls/ });
        const hasControlsTab = await controlsTab.count() > 0;
        if (!hasControlsTab) noControls.push(`${id} (no Controls tab)`);
        else if (!ok && await panel.getByText('This story has no controls').count()) noControls.push(id);
        else if (!ok) unrendered.push(`${id} (no controls table)`);
        // The Code panel: open its tab, wait for the snippet (it arrives on the channel after render), read it.
        const longReason = await page.evaluate((storyId) => {
          const render = document.querySelector('#storybook-preview-iframe')?.contentWindow?.__STORYBOOK_PREVIEW__?.currentRender;
          const p = render?.id === storyId ? render.story?.parameters : undefined;
          return p?.longSnippet ?? p?.longSnippets?.[storyId] ?? null;
        }, id);
        const codeTab = panel.getByRole('tab', { name: /^Code$/ });
        let problem = 'no Code panel';
        if (await codeTab.count()) {
          await codeTab.click();
          for (let tries = 0; tries < 20; tries++) {
            const pre = panel.locator('pre');
            snippets[id] = await pre.count() ? await pre.first().innerText() : await panel.innerText().then((t) => (/No code available/i.test(t) ? 'No code available' : ''));
            problem = codeProblem(snippets[id], longReason);
            if (!problem) break;
            await page.waitForTimeout(150);
          }
          if (hasControlsTab) await controlsTab.click();
        }
        report.stories[id] = { code: snippets[id] ?? '', problem, longReason, controls: ok > 0, negative: negative.has(id) };
        if (negative.has(id)) { if (problem) caught.push(id); else noCode.push(`${id} (negative fixture passed the code check)`); }
        else if (problem) noCode.push(`${id} (${problem})`);
      }
      // Docs pages: expand every "Show code", then compare each highlighted
      // block's rendered text with its source text.
      for (let id; (id = docsQueue.shift());) {
        const event = await page.evaluate((docsPageId) => new Promise((done) => {
          const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
          const timer = setTimeout(() => { channel.off('docsRendered', finish); done('timeout'); }, 30_000);
          function finish() { clearTimeout(timer); channel.off('docsRendered', finish); done('docsRendered'); }
          channel.on('docsRendered', finish);
          history.pushState(null, '', `?path=/docs/${docsPageId}`);
          window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
        }), id);
        if (event !== 'docsRendered') { unrendered.push(`${id} (docs ${event})`); continue; }
        const { blocks, storybookBlocks } = await page.evaluate(async () => {
          const doc = document.querySelector('#storybook-preview-iframe').contentDocument;
          const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
          // Stories render after the page; click each "Show code" as it appears,
          // until two polls in a row find none left.
          for (let tries = 0, quiet = 0; tries < 40 && quiet < 2; tries++) {
            await sleep(250);
            const buttons = [...doc.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Show code');
            buttons.forEach((b) => b.click());
            quiet = buttons.length ? 0 : quiet + 1;
          }
          // A snippet is formatted (and can arrive on the channel) after its block opens: wait for text.
          const bodies = () => [...doc.querySelectorAll('.abmex-CodeBlock')].map((block) => block.querySelector('.abmex-CodeBlock-Body') ?? block);
          for (let tries = 0; tries < 40; tries++) {
            if (bodies().every((body) => body.textContent.trim())) break;
            await sleep(250);
          }
          return {
            blocks: [...doc.querySelectorAll('.abmex-CodeBlock')].map((block) => {
              const body = block.querySelector('.abmex-CodeBlock-Body') ?? block;
              const language = block.querySelector('.abmex-CodeBlock-Language')?.textContent.trim() ?? '';
              // Code a story renders itself is the story's content; docs code (outside stories) must also be formatted JSX.
              return { rendered: body.innerText, source: body.textContent, jsx: /^(jsx|tsx)$/.test(language) && !block.closest('.sb-story') };
            }),
            // Storybook's own highlighter outside a story: docs code must be the ABMEX CodeBlock.
            storybookBlocks: [...doc.querySelectorAll('pre.prismjs')].filter((pre) => !pre.closest('.sb-story, .abmex-CodeBlock')).length,
          };
        });
        blocksChecked += blocks.length;
        const problem = (storybookBlocks ? `${storybookBlocks} code block(s) in Storybook's highlighter, not the ABMEX CodeBlock` : null) ?? blocks.map(blockProblem).find(Boolean);
        report.docs[id] = { blocks: blocks.length, problem: problem ?? null, negative: negativeDocs.has(id) };
        if (negativeDocs.has(id)) { if (problem) caughtDocs.push(id); else badBlocks.push(`${id} (negative fixture passed the code-block check)`); }
        else if (problem) badBlocks.push(`${id} (${problem})`);
      }
      await page.close();
    }));
  } finally {
    await browser.close();
    server.close();
  }
  if (opts.dump) await writeFile(opts.dump, JSON.stringify(snippets, null, 2));
  const summary = [
    `stories: ${ids.length - negative.size}; without controls: ${noControls.length}; not rendered: ${unrendered.length}; without a code snippet: ${noCode.length}; negative fixtures caught: ${caught.length} of ${negative.size}`,
    `docs pages: ${docsIds.length - negativeDocs.size}; code blocks checked: ${blocksChecked}; badly rendered or unformatted: ${badBlocks.length}; negative fixtures caught: ${caughtDocs.length} of ${negativeDocs.size}`,
  ];
  if (opts.report) await writeFile(opts.report, JSON.stringify({ ...report, noControls, unrendered, noCode, badBlocks, summary }, null, 2));
  for (const line of summary) console.log(line);
  for (const line of noCode) console.log(`  no code: ${line}`);
  for (const line of badBlocks) console.log(`  code block: ${line}`);
  for (const line of unrendered) console.log(`  not rendered: ${line}`);
  assert.deepEqual(noControls, [], 'stories whose Controls panel reads "This story has no controls"');
  assert.deepEqual(noCode, [], 'stories whose Code panel shows no real snippet (or a negative fixture the check missed)');
  assert.equal(caught.length, negative.size, 'every negative fixture fails the code check');
  assert.deepEqual(badBlocks, [], 'Docs pages whose code blocks render collapsed or are unformatted (or a negative fixture the check missed)');
  assert.equal(caughtDocs.length, negativeDocs.size, 'every negative Docs fixture fails the code-block check');
  assert.deepEqual(unrendered, [], 'stories that did not render (or rendered no controls panel) within 30 s');
});

/**
 * Why a `@abmex/ui-v2` component's documented defaults are wrong, or null. RAC's
 * types document `react-aria-*` class defaults, but ABMEX replaces them with
 * `abmex-*` identity classes (OD-6): a ui-v2 component that documents a
 * `className` default documents its `abmex-*` identity, and no prop documents a
 * `react-aria-*` default.
 */
function docgenDefaultProblem(entry) {
  const props = entry.reactDocgenTypescript?.props ?? {};
  for (const [name, prop] of Object.entries(props)) {
    const value = prop?.defaultValue?.value;
    if (typeof value === 'string' && /react-aria-/.test(value)) return `${name} documents RAC's default ${value}`;
  }
  const className = props.className?.defaultValue?.value;
  if (className !== undefined && !/^'abmex-[\w-]+'$/.test(className)) return `className documents ${className}, not an abmex-* identity class`;
  return null;
}

test('no @abmex/ui-v2 component documents a react-aria-* default (docgen, MCP manifest)', async () => {
  const { components } = JSON.parse(await readFile(join(root, 'manifests', 'components.json'), 'utf8'));
  const v2 = Object.values(components).filter((c) => c.path?.includes('packages/ui-v2/src/'));
  assert.ok(v2.length > 0, 'the components manifest lists no @abmex/ui-v2 component; run pnpm build-storybook');
  // Negative fixtures: the check must catch RAC's default and a non-identity default.
  const fixture = (value) => ({ reactDocgenTypescript: { props: { className: { defaultValue: { value } } } } });
  assert.ok(docgenDefaultProblem(fixture("'react-aria-Button'")), 'negative fixture: a react-aria-* default passed');
  assert.ok(docgenDefaultProblem(fixture("'button'")), 'negative fixture: a non-identity default passed');
  assert.equal(docgenDefaultProblem(fixture("'abmex-Button'")), null);
  const problems = v2.map((c) => [c.id, docgenDefaultProblem(c)]).filter(([, p]) => p).map(([id, p]) => `${id}: ${p}`);
  const documented = v2.filter((c) => c.reactDocgenTypescript?.props?.className?.defaultValue).length;
  console.log(`ui-v2 components: ${v2.length}; documenting a className default: ${documented}; wrong defaults: ${problems.length}`);
  assert.deepEqual(problems, [], 'ui-v2 components that document a react-aria-* or non-identity default');
});
