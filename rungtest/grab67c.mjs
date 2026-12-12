import { browser, open, run, still } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 6, xp: 640, sessions: 6, seenPlans: true, goal: 'strong', char: 'ace', streak: 4, best: 4, lastDone: '2026-12-10', xpByDate: { '2026-12-10': 50, '2026-12-09': 30, '2026-12-08': 30, '2026-12-07': 50 }, tapHints: 5, theme: 'light', mode: 'program', lv: L(1) };
const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: base });
await run(page, 600); await still(page, 300);
await page.screenshot({ path: 'out67/before-today.png' });
console.log(await page.evaluate(() => [JSON.parse(localStorage.getItem(Object.keys(localStorage)[0]) || '{}').mode, document.querySelector('#todayBtn').textContent, (document.querySelector('#today') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 300)]));
await ctx.close(); await browser.close();
