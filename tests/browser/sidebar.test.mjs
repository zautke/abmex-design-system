#!/usr/bin/env node
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer as createNetServer } from 'node:net';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

function Usage() { console.log('Usage: node tests/browser/sidebar.test.mjs [-h|--help]'); }
const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) { Usage(); process.exit(0); }
if (args.length) { Usage(); process.exit(2); }

test('built sidebar collapses, expands, resizes by keyboard, persists and morphs its chevron', async () => {
  // Vite reads port 0 as "use the default", so ask the OS for a free port first.
  const port = await new Promise(done => { const probe = createNetServer().listen(0, '0.0.0.0', () => { const { port } = probe.address(); probe.close(() => done(port)); }); });
  const server = await createServer({ configFile: false, server: { host: '0.0.0.0', port, strictPort: true }, esbuild: { jsx: 'automatic' } });
  let browser;
  try {
    await server.listen();
    // Use installed Chrome by default; never download a browser during the check.
    browser = await chromium.launch({ channel: process.env.ABMEX_BROWSER_CHANNEL || 'chrome', headless: true });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(`http://127.0.0.1:${port}/tests/browser/sidebar.html`);

    const nav = page.getByRole('navigation', { name: 'Sidebar' });
    const rail = page.getByRole('separator', { name: 'Sidebar width' });
    const width = () => nav.evaluate(el => el.getBoundingClientRect().width);
    await nav.waitFor();
    assert.equal(await width(), 280);
    assert.equal(await nav.getAttribute('data-slot'), 'sidebar');

    // Keyboard: Tab reaches the trigger, both items, the rail, then leaves the sidebar.
    const order = [];
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent));
    }
    assert.deepEqual(order, ['Collapse sidebar', 'Home', 'Search', 'Sidebar width', 'After']);

    // Rail: End and Home jump to the limits, arrows step by 10 and Shift by 50.
    await rail.focus();
    await page.keyboard.press('End');
    assert.equal(await rail.getAttribute('aria-valuenow'), '400');
    assert.equal(await width(), 400);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await rail.getAttribute('aria-valuenow'), '390');
    await page.keyboard.press('Home');
    await page.keyboard.press('Shift+ArrowRight');
    assert.equal(await rail.getAttribute('aria-valuenow'), '250');
    assert.equal(await width(), 250);

    // Collapse with the keyboard; the chevron morphs through intermediate shapes.
    await page.evaluate(() => document.documentElement.style.setProperty('--toggle-duration', '4s'));
    const trigger = page.locator('[data-slot="sidebar-trigger"]');
    const path = trigger.locator('path');
    const before = await path.evaluate(el => getComputedStyle(el).d);
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    const during = await path.evaluate(el => getComputedStyle(el).d);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(await trigger.getAttribute('aria-label'), 'Expand sidebar');
    assert.notEqual(during, before);
    assert.notEqual(during, 'path("M 9 6 L 15 12 L 9 18")');
    assert.equal(await width(), 64);
    assert.equal(await rail.count(), 0);
    const content = page.locator('[data-slot="sidebar-content"]');
    assert.equal(await content.evaluate(el => el.hidden && el.inert), true);
    assert.equal(await page.getByRole('button', { name: 'Home' }).count(), 0);

    // Persisted: a reload restores the collapsed state and the stored width.
    await page.reload();
    await nav.waitFor();
    assert.equal(await page.locator('[data-slot="sidebar-trigger"]').getAttribute('aria-expanded'), 'false');
    assert.equal(await width(), 64);
    await page.locator('[data-slot="sidebar-trigger"]').click();
    assert.equal(await width(), 250);
    await page.reload();
    await nav.waitFor();
    assert.equal(await width(), 250);
    assert.equal(await rail.getAttribute('aria-valuenow'), '250');

    // Reduced motion: the chevron swaps without a transition.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => { document.documentElement.dataset.reduceMotion = 'true'; });
    await page.locator('[data-slot="sidebar-trigger"]').click();
    assert.equal(await page.locator('[data-slot="sidebar-trigger"] path').evaluate(el => getComputedStyle(el).d), 'path("M 9 6 L 15 12 L 9 18")');

    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await server.close();
  }
});
