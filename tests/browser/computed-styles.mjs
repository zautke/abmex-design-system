#!/usr/bin/env node
// Records getComputedStyle of every element (and its ::before/::after) in every
// ui-v2 story, in Phosphor and CEV, dark and light, from a running Storybook;
// compares two recordings.
import { createWriteStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createGzip, gunzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

function Usage() {
  console.log(`Usage: node tests/browser/computed-styles.mjs [-h|--help] (-u|--url <storybook> -o|--out <file.json.gz> [-p|--prefix <id prefix>] | -c|--compare <before> <after>)`);
}
const argv = process.argv.slice(2); const o = { prefix: 'abmex-ui-v2' };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '--help') { Usage(); process.exit(0); }
  else if (a === '-u' || a === '--url') o.url = argv[++i];
  else if (a === '-o' || a === '--out') o.out = argv[++i];
  else if (a === '-p' || a === '--prefix') o.prefix = argv[++i];
  else if (a === '-c' || a === '--compare') o.compare = [argv[++i], argv[++i]];
  else { Usage(); process.exit(2); }
}
const CONFIGS = [['phosphor', 'dark'], ['phosphor', 'light'], ['cev', 'dark'], ['cev', 'light'], ['claude', 'dark'], ['claude', 'light']];

async function record() {
  const index = await (await fetch(`${o.url}/index.json`)).json();
  const ids = Object.values(index.entries).filter((e) => e.type === 'story' && e.id.startsWith(o.prefix)).map((e) => e.id).sort();
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const gz = createGzip(); gz.pipe(createWriteStream(o.out));
  let n = 0, values = 0;
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    for (const id of ids) for (const [family, mode] of CONFIGS) {
      for (let attempt = 0; ; attempt++) {
        try {
          await page.goto(`${o.url}/iframe.html?id=${id}&viewMode=story&globals=family:${family};theme:${mode}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
          await page.waitForSelector('body.sb-show-main, body.sb-show-errordisplay', { timeout: 180000 });
          break;
        } catch (e) { if (attempt >= 2) throw e; console.log(`retry ${id} ${family}/${mode}: ${e.message.split('\n')[0]}`); }
      }
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      const els = await page.evaluate(() => {
        const skip = (el) => el.closest('#storybook-docs, script, style, link, meta, .sb-wrapper, .sb-errordisplay, .sb-preparing-story, .sb-preparing-docs, .sb-nopreview');
        const props = [...getComputedStyle(document.body)].filter((p) => !p.startsWith('--'));
        const out = [];
        const path = (el) => { const p = []; for (let e = el; e && e !== document.body; e = e.parentElement) p.unshift(e.tagName.toLowerCase() + (e.dataset.slot ? `[${e.dataset.slot}]` : '')); return p.join('>'); };
        for (const el of document.body.querySelectorAll('*')) {
          if (skip(el)) continue;
          for (const pseudo of [null, '::before', '::after']) {
            const cs = getComputedStyle(el, pseudo);
            if (pseudo && cs.content === 'none') continue;
            out.push([path(el) + (pseudo ?? ''), props.map((p) => cs.getPropertyValue(p))]);
          }
        }
        return { props, out };
      });
      gz.write(JSON.stringify({ id, family, mode, ...els }) + '\n');
      n++; values += els.out.length * els.props.length;
    }
  } finally { await browser.close(); gz.end(); }
  console.log(`${ids.length} stories x ${CONFIGS.length} configs = ${n} renders, ${values} values -> ${o.out}`);
}

async function load(f) {
  const m = new Map();
  for (const line of gunzipSync(await readFile(f)).toString().split('\n')) if (line) { const r = JSON.parse(line); m.set(`${r.id} ${r.family}/${r.mode}`, r); }
  return m;
}
async function compare() {
  const [a, b] = await Promise.all(o.compare.map(load));
  let values = 0; const diffs = [];
  for (const [key, x] of a) {
    const y = b.get(key);
    if (!y) { diffs.push(`${key}: missing after`); continue; }
    if (x.out.length !== y.out.length) diffs.push(`${key}: ${x.out.length} elements before, ${y.out.length} after`);
    const yi = new Map(); y.props.forEach((p, i) => yi.set(p, i));
    for (let i = 0; i < Math.min(x.out.length, y.out.length); i++) {
      const [px, vx] = x.out[i], [py, vy] = y.out[i];
      if (px !== py) { diffs.push(`${key} #${i}: path ${px} -> ${py}`); continue; }
      x.props.forEach((p, j) => { values++; const v2 = vy[yi.get(p)]; if (vx[j] !== v2) diffs.push(`${key} #${i} ${px} ${p}: ${vx[j]} -> ${v2}`); });
    }
  }
  for (const key of b.keys()) if (!a.has(key)) diffs.push(`${key}: missing before`);
  console.log(`compared ${values} values over ${a.size} renders; differences: ${diffs.length}`);
  for (const d of diffs.slice(0, 400)) console.log(`  ${d}`);
  process.exit(diffs.length ? 1 : 0);
}
if (o.compare) await compare(); else if (o.url && o.out) await record(); else { Usage(); process.exit(2); }
