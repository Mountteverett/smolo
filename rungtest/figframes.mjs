// Draw a figure at several points of its loop, as the app blends them. Usage: node figframes.mjs out.png figId [char] [n]
import { browser, open, run, still } from './lib6.mjs';
const URL = process.env.RUNG_URL || 'file:///home/claude/rung-web/dist-artifact/index.html';
const id = process.argv[3] || 'jacks', ch = process.argv[4] || 'ace', n = +(process.argv[5] || 9);
const { ctx, page } = await open(URL, { viewport: { width: 150 * n + 20, height: 230 }, state: { v: 2, placed: true, based: true, rung: 8, goal: 'strong', char: ch } });
await run(page, 300);
const ok = await page.evaluate(({ id, ch, n }) => {
  const C = window.RungCore, fg = C.FIGS[id]; let h = '<div id="figlook" style="position:fixed;inset:0;z-index:999;background:#0E1013;padding:10px;display:flex;gap:6px">';
  const blend = C.blendPose || function (fg, a, b, t) { return C.lerpPose ? C.lerpPose(a, b, t) : (function () { const o = {}; for (const k in a) { o[k] = [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t]; } return o; })(); };
  for (let j = 0; j < n; j++) { const lp = j / (n - 1) * (fg.kf.length > 2 ? 1 : .5), ph = (lp - Math.floor(lp)) * fg.kf.length, i = Math.floor(ph) % fg.kf.length, t = (1 - Math.cos(Math.PI * (ph - Math.floor(ph)))) / 2;
    const p = blend(fg, fg.kf[i], fg.kf[(i + 1) % fg.kf.length], t);
    h += '<div style="width:144px;height:200px;display:flex">' + C.figMarkup(id, p, null, 'x', null, { ch }) + '</div>'; }
  document.body.insertAdjacentHTML('beforeend', h + '</div>');
  document.querySelectorAll('#figlook svg').forEach(s => { s.style.width = '100%'; s.style.height = '100%'; });
  return Object.keys(C).length;
}, { id, ch, n });
await still(page, 300); await page.screenshot({ path: process.argv[2] });
await browser.close();
