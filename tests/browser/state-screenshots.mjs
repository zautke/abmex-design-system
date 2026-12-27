#!/usr/bin/env node
// DoD screenshots: hover / pressed / selected / focus-visible / disabled and an
// overlay entering animation for Button, ListBox, Select, Tabs, Checkbox and
// Slider in Phosphor dark, Phosphor light and CEV, from a running Storybook.
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

function Usage() { console.log('Usage: node tests/browser/state-screenshots.mjs -u|--url <storybook> -o|--out <dir> [-p|--prefix <file prefix>]'); }
const argv = process.argv.slice(2); const o = { prefix: '' };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '--help') { Usage(); process.exit(0); }
  else if (a === '-u' || a === '--url') o.url = argv[++i];
  else if (a === '-o' || a === '--out') o.out = argv[++i];
  else if (a === '-p' || a === '--prefix') o.prefix = argv[++i];
  else { Usage(); process.exit(2); }
}
if (!o.url || !o.out) { Usage(); process.exit(2); }
mkdirSync(o.out, { recursive: true });
const THEMES = [['phosphor', 'dark'], ['phosphor', 'light'], ['cev', 'dark']];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 720, height: 420 }, deviceScaleFactor: 2 });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Animation.enable');
let n = 0;
async function open(id, family, mode) {
  await page.goto(`${o.url}/iframe.html?id=abmex-ui-v2-${id}&viewMode=story&globals=family:${family};theme:${mode}`, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForSelector('body.sb-show-main', { timeout: 300000 });
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(700, 410);
  await page.waitForTimeout(300);
}
async function shot(name) {
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${o.out}/${o.prefix}${name}.png` });
  n++;
}
const center = async (sel, i = 0) => { const b = await page.locator(sel).nth(i).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };

for (const [family, mode] of THEMES) {
  const t = `${family}-${mode}`;
  // Button
  await open('button--variants', family, mode);
  await shot(`button-${t}-rest`);
  let [x, y] = await center('.abmex-Button');
  await page.mouse.move(x, y); await shot(`button-${t}-hover`);
  await page.mouse.down(); await shot(`button-${t}-pressed`); await page.mouse.up();
  await page.mouse.move(700, 410); await page.keyboard.press('Tab'); await shot(`button-${t}-focus-visible`);
  await open('button--disabled', family, mode); await shot(`button-${t}-disabled`);
  // ListBox
  await open('listbox--default', family, mode);
  [x, y] = await center('[role=option]', 1);
  await page.mouse.move(x, y); await shot(`listbox-${t}-hover`);
  await page.mouse.down(); await shot(`listbox-${t}-pressed`); await page.mouse.up();
  await page.mouse.move(700, 410); await page.keyboard.press('ArrowDown'); await shot(`listbox-${t}-focus-visible`);
  await page.keyboard.press('Space'); await page.keyboard.press('ArrowDown'); await shot(`listbox-${t}-selected`);
  // Select: the popover's entering animation, slowed 40x, then open
  await open('select--default', family, mode);
  [x, y] = await center('.abmex-Select button');
  await page.mouse.move(x, y); await shot(`select-${t}-hover`);
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.025 });
  await page.mouse.click(x, y);
  await page.waitForTimeout(60); await shot(`select-${t}-open-entering`);
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
  await page.waitForTimeout(800); await shot(`select-${t}-open`);
  // Tabs
  await open('tabs--default', family, mode);
  [x, y] = await center('[role=tab]', 1);
  await page.mouse.move(x, y); await shot(`tabs-${t}-hover`);
  await page.mouse.click(x, y); await page.mouse.move(700, 410); await shot(`tabs-${t}-selected`);
  await page.keyboard.press('ArrowRight'); await shot(`tabs-${t}-focus-visible`);
  // Checkbox
  await open('checkbox--default', family, mode);
  [x, y] = await center('.abmex-Checkbox');
  await page.mouse.move(x, y); await shot(`checkbox-${t}-hover`);
  await page.mouse.down(); await shot(`checkbox-${t}-pressed`); await page.mouse.up();
  await page.mouse.move(700, 410); await shot(`checkbox-${t}-selected`);
  await open('checkbox--default', family, mode); await page.keyboard.press('Tab'); await shot(`checkbox-${t}-focus-visible`);
  await open('checkbox--disabled', family, mode); await shot(`checkbox-${t}-disabled`);
  await open('checkbox--indeterminate', family, mode); await shot(`checkbox-${t}-indeterminate`);
  // Slider
  await open('slider--default', family, mode);
  [x, y] = await center('.abmex-Slider-Thumb');
  await page.mouse.move(x, y); await shot(`slider-${t}-hover`);
  await page.mouse.down(); await page.mouse.move(x + 40, y); await shot(`slider-${t}-dragging`); await page.mouse.up();
  await page.mouse.move(700, 410); await page.keyboard.press('ArrowRight'); await shot(`slider-${t}-focus-visible`);
}
await browser.close();
console.log(`${n} screenshots -> ${o.out}`);
