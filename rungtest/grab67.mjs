// 0.26 sheet: grab the real figure's markup and line weights from the parked 0.25.4 build, and shoot the four "before" screens in light.
import { browser, open, run, still, playThrough } from './lib6.mjs';
import fs from 'fs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 6, xp: 640, sessions: 6, seenPlans: true, seenDials: true, goal: 'strong', char: 'ace', streak: 4, best: 4, lastDone: '2026-12-10', xpByDate: { '2026-12-10': 50, '2026-12-09': 30, '2026-12-08': 30, '2026-12-07': 50 }, tapHints: 5, theme: 'light' };
fs.mkdirSync('out67', { recursive: true });
{
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(1) }) });
  await run(page, 600); await still(page, 300);
  await page.screenshot({ path: 'out67/before-today.png' });
  console.log('THEME', await page.evaluate(() => [document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor]));
  await page.locator('#todayBtn').click(); await run(page, 900); await still(page, 200);
  const fig = await page.evaluate(() => { const s = document.querySelector('#stage svg'); const r = s.getBoundingClientRect(); const out = { vb: s.getAttribute('viewBox'), cls: s.getAttribute('class'), box: [Math.round(r.width), Math.round(r.height)], style: s.getAttribute('style'), html: s.outerHTML.length, parts: [] };
    const seen = new Set(); s.querySelectorAll('*').forEach(e => { const c = getComputedStyle(e); const k = e.tagName + '.' + e.getAttribute('class'); if (seen.has(k)) return; seen.add(k); out.parts.push(k + ' sw=' + c.strokeWidth + ' stroke=' + c.stroke + ' fill=' + c.fill + ' cap=' + c.strokeLinecap); }); return out; });
  console.log(JSON.stringify(fig, null, 0).slice(0, 3500));
  fs.writeFileSync('out67/fig-idle.svg', await page.evaluate(() => document.querySelector('#stage svg').outerHTML));
  await page.locator('#session [data-a="start"]').click(); await run(page, 5200); await still(page, 200);
  await page.screenshot({ path: 'out67/before-move.png' });
  fs.writeFileSync('out67/fig-move.svg', await page.evaluate(() => document.querySelector('#stage svg').outerHTML));
  console.log('MOVE', await page.evaluate(() => [(document.querySelector('#session .s-name:not(.vh)') || {}).textContent, document.getElementById('doseN').textContent, document.getElementById('doseU').textContent, [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a + ':' + b.textContent.trim()).join(' | ')]));
  await ctx.close();
}
await browser.close();
