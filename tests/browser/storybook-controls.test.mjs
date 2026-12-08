#!/usr/bin/env node
// Every story in the built Storybook shows controls: opens each story of
// apps/storybook/storybook-static in the manager UI, in headless Chrome, and
// fails on any whose Controls panel reads "This story has no controls".
// Build first: `pnpm build-storybook`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';

function Usage() {
  console.log(`Usage: node tests/browser/storybook-controls.test.mjs [-h|--help] [-j|--jobs <n>]

  -j, --jobs <n>   pages checked in parallel (default 4)
  -h, --help       this text`);
}
const argv = process.argv.slice(2);
const opts = { jobs: 4 };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '--help') { Usage(); process.exit(0); }
  else if (a === '-j' || a === '--jobs') opts.jobs = Number(argv[++i]);
  else { Usage(); process.exit(2); }
}
if (!(opts.jobs > 0)) { Usage(); process.exit(2); }

const root = resolve('apps/storybook/storybook-static');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };

test('every story in the built Storybook has controls', async () => {
  const { entries } = JSON.parse(await readFile(join(root, 'index.json'), 'utf8'));
  const ids = Object.values(entries).filter((e) => e.type === 'story').map((e) => e.id);
  assert.ok(ids.length > 0, 'index.json lists no stories; run pnpm build-storybook');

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
  try {
    const queue = [...ids];
    await Promise.all(Array.from({ length: opts.jobs }, async () => {
      const page = await browser.newPage();
      // Load the manager once, then move between stories inside it as the sidebar
      // does (history plus popstate), waiting for the preview's render event.
      await page.goto(`${base}/?path=/story/${ids[0]}`);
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
        // The panel's empty state appears 100 ms after it renders; read it once settled.
        await page.waitForTimeout(300);
        const ok = await panel.locator('table').count();
        if (!ok && await panel.getByText('This story has no controls').count()) noControls.push(id);
        else if (!ok) unrendered.push(`${id} (no controls table)`);
      }
      await page.close();
    }));
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`stories: ${ids.length}; without controls: ${noControls.length}; not rendered: ${unrendered.length}`);
  assert.deepEqual(noControls, [], 'stories whose Controls panel reads "This story has no controls"');
  assert.deepEqual(unrendered, [], 'stories that did not render (or rendered no controls panel) within 30 s');
});
