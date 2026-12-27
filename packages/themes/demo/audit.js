// Browser audit of a built theme demo, both modes: unused roles or colours, text under 4.5:1, fonts, sideways overflow.
// Pass this file to a browser tool that evaluates a function in the page. Clean = `unused` and `low` empty in both modes.
async () => {
  await document.fonts.ready;
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0,0,1,1); cx.fillStyle = c; cx.fillRect(0,0,1,1); return [...cx.getImageData(0,0,1,1).data]; };
  const L = ([r,g,b]) => { const f = (v) => (v/=255) <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4; return .2126*f(r)+.7152*f(g)+.0722*f(b); };
  const ratio = (a,b) => { const [x,y] = [L(a),L(b)].sort((p,q)=>q-p); return (x+.05)/(y+.05); };
  const bgOf = (el) => { for (; el; el = el.parentElement) { const c = rgba(getComputedStyle(el).backgroundColor); if (c[3] > 250) return c; } return [0,0,0,255]; };
  const out = {};
  for (const m of ['dark','light']) {
    document.querySelector(`[data-set="${m}"]`).click();
    const low = new Map();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const el = w.currentNode.parentElement, t = w.currentNode.data.trim(); if (!t || el.closest('script,style,.behind,[disabled]') || !el.getClientRects().length) continue; const s = getComputedStyle(el); const r = ratio(rgba(s.color), bgOf(el)); if (r < 4.5) low.set((el.className || el.tagName) + '|' + t.slice(0,24), +r.toFixed(2)); }
    out[m] = { ...window.themeDemo, low: [...low].slice(0, 20) };
  }
  document.querySelector('[data-set="dark"]').click();
  out.fonts = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.style);
  out.overflow = [document.documentElement.scrollWidth, innerWidth];
  return out;
}
