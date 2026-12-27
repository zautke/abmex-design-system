#!/usr/bin/env node
// Records the computed sizes of a representative set of stories and of every
// length token, from the built Storybook in headless Chrome at a 16px root, and
// compares two recordings. Used to prove the px-to-rem move changed no computed
// value. Build first: `pnpm build-storybook`.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';

function Usage() {
  console.log(`Usage: node tests/browser/computed-sizes.mjs [-h|--help] (-o|--out <file> | -c|--compare <before> <after>)

  -o, --out <file>               record the built Storybook's computed sizes into <file> (JSON)
  -c, --compare <before> <after> compare two recordings; exit 1 on any difference
  -h, --help                     this text`);
}
const argv = process.argv.slice(2);
const opts = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '--help') { Usage(); process.exit(0); }
  else if (a === '-o' || a === '--out') opts.out = argv[++i];
  else if (a === '-c' || a === '--compare') opts.compare = [argv[++i], argv[++i]];
  else { Usage(); process.exit(2); }
}
if (!opts.out === !opts.compare || (opts.compare && opts.compare.some((f) => !f))) { Usage(); process.exit(2); }

// Stories that between them use every token category and both component sets.
const STORIES = [
  'abmex-tokens-typography--scale', 'abmex-tokens-typography--families', 'abmex-tokens-scale--spacing',
  'abmex-tokens-scale--radius', 'abmex-tokens-scale--borders-and-shadows', 'abmex-tokens-stacking--layers',
  'abmex-theme-modes--side-by-side',
  'abmex-ui-button--default', 'abmex-ui-iconbutton--default', 'abmex-ui-tabs--default', 'abmex-ui-segmentedcontrol--default',
  'abmex-ai-composer-promptcomposer--default', 'abmex-ai-chat-chatbubble--default', 'abmex-ui-codeblock--default',
  'abmex-ui-settingsfields--default', 'abmex-ai-conversations-conversationlistitem--default', 'abmex-ui-imagetile--default',
  'abmex-ai-composer-attachmentstrip--default', 'abmex-ui-statusdot--default', 'abmex-ai-status-tokencounter--default',
  'react-aria-components-button--example', 'react-aria-components-tabs--example', 'react-aria-components-textfield--example',
  'react-aria-components-checkbox--example', 'react-aria-components-switch--example', 'react-aria-components-slider--example',
  'react-aria-components-calendar--example', 'react-aria-components-table--example', 'react-aria-components-taggroup--example',
  'react-aria-components-meter--example', 'react-aria-hooks-button--example', 'react-aria-hooks-textfield--example',
];
const PROPS = ['font-size', 'line-height', 'letter-spacing', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'border-top-width', 'border-right-width', 'border-bottom-width',
  'border-left-width', 'border-top-left-radius', 'border-bottom-right-radius', 'row-gap', 'column-gap', 'outline-width',
  'outline-offset', 'box-shadow', 'width', 'height', 'min-height', 'max-width', 'inset-block-start', 'translate', 'transform'];

async function record(out) {
  const root = resolve('apps/storybook/storybook-static');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    if (path.endsWith('/')) path += 'index.html';
    try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }); res.end(body); }
    catch { res.writeHead(404); res.end(); }
  }).listen(0, '0.0.0.0');
  await new Promise((done) => server.once('listening', done));
  const base = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch({ channel: process.env.ABMEX_BROWSER_CHANNEL || 'chrome', headless: true });
  const result = { rootFontSize: null, tokens: {}, stories: {} };
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    for (const id of STORIES) {
      await page.goto(`${base}/iframe.html?id=${id}&viewMode=story&globals=backgrounds.grid:!false`);
      await page.waitForSelector('body.sb-show-main, body.sb-show-errordisplay');
      await page.evaluate(() => document.fonts.ready);
      // Some kit styles transition on load; settle every element at its end state.
      await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
      await page.waitForTimeout(200);
      const data = await page.evaluate((props) => {
        const els = [...document.querySelectorAll('#storybook-root *')];
        return els.map((el) => {
          const cs = getComputedStyle(el);
          const box = el.getBoundingClientRect();
          return [el.tagName.toLowerCase(), ...props.map((p) => cs.getPropertyValue(p)), box.width.toFixed(3), box.height.toFixed(3), box.x.toFixed(3), box.y.toFixed(3)].join('|');
        });
      }, PROPS);
      result.stories[id] = data;
      if (!result.rootFontSize) {
        result.rootFontSize = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
        // Every custom property on <html>, resolved through a probe: lengths as a
        // width, shadows as a box-shadow. Mode does not change lengths.
        result.tokens = await page.evaluate(() => {
          const names = [...getComputedStyle(document.documentElement)].filter((n) => n.startsWith('--'));
          const probe = document.body.appendChild(document.createElement('div'));
          probe.style.position = 'absolute';
          const out = {};
          for (const name of names) {
            const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
            if (!/\d(px|rem|em)\b/.test(raw)) continue;
            probe.style.width = ''; probe.style.boxShadow = ''; probe.style.lineHeight = '';
            probe.style.width = `var(${name})`;
            let value = getComputedStyle(probe).width;
            if (value === 'auto' || probe.style.width === '' || !/px$/.test(value) || /\s/.test(raw)) {
              probe.style.width = '';
              probe.style.boxShadow = `var(${name})`;
              value = getComputedStyle(probe).boxShadow;
            }
            out[name] = value;
          }
          probe.remove();
          return out;
        });
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  await writeFile(out, JSON.stringify(result, null, 1));
  const elements = Object.values(result.stories).reduce((n, s) => n + s.length, 0);
  console.log(`root font-size ${result.rootFontSize}; ${Object.keys(result.stories).length} stories, ${elements} elements, ${PROPS.length + 4} values each; ${Object.keys(result.tokens).length} length tokens -> ${out}`);
}

async function compare(beforeFile, afterFile) {
  const [before, after] = await Promise.all([beforeFile, afterFile].map(async (f) => JSON.parse(await readFile(f, 'utf8'))));
  const diffs = [];
  let values = 0;
  for (const id of STORIES) {
    const a = before.stories[id] ?? [], b = after.stories[id] ?? [];
    if (a.length !== b.length) diffs.push(`${id}: ${a.length} elements before, ${b.length} after`);
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const x = a[i].split('|'), y = b[i].split('|');
      values += x.length;
      x.forEach((v, j) => { if (v !== y[j]) diffs.push(`${id} #${i} <${x[0]}> ${[ 'tag', ...PROPS, 'box-width', 'box-height', 'box-x', 'box-y'][j]}: ${v} -> ${y[j]}`); });
    }
  }
  const names = new Set([...Object.keys(before.tokens), ...Object.keys(after.tokens)]);
  for (const name of names) {
    values++;
    if (before.tokens[name] !== after.tokens[name]) diffs.push(`token ${name}: ${before.tokens[name]} -> ${after.tokens[name]}`);
  }
  console.log(`compared ${values} values (${names.size} tokens, ${STORIES.length} stories) at root font-size ${before.rootFontSize} / ${after.rootFontSize}; differences: ${diffs.length}`);
  for (const d of diffs.slice(0, 50)) console.log(`  ${d}`);
  process.exit(diffs.length ? 1 : 0);
}

if (opts.out) await record(opts.out); else await compare(...opts.compare);
