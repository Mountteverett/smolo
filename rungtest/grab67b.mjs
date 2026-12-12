// 0.26 sheet: the reward "before" screen (light), from the parked 0.25.4 build.
import { browser, open, run, still, playThrough } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 6, xp: 640, sessions: 6, seenPlans: true, seenDials: true, goal: 'strong', char: 'ace', streak: 4, best: 4, lastDone: '2026-12-10', xpByDate: { '2026-12-10': 50, '2026-12-09': 30, '2026-12-08': 30, '2026-12-07': 50 }, tapHints: 5, theme: 'light' };
const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(1) }) });
await run(page, 600); await page.locator('#todayBtn').click(); await run(page, 900);
const end = await playThrough(page); console.log('END', end);
await run(page, 600); await still(page, 300);
if (end === 'feelsave') { await page.screenshot({ path: 'out67/before-feel.png' }); const b = page.locator('#session [data-a="feelsave"]'); const opts = await page.locator('#session [data-feel]').count(); console.log('feel opts', opts); if (opts) await page.locator('#session [data-feel]').nth(2).click(); await run(page, 200); await b.click(); await run(page, 2600); await still(page, 600); }
await page.screenshot({ path: 'out67/before-reward.png' });
console.log(await page.evaluate(() => { const s = document.getElementById('session'); return [s.hidden, (s.innerText || '').replace(/\s+/g, ' ').slice(0, 400), [...document.querySelectorAll('#session [data-a]')].map(b => b.dataset.a + ':' + b.textContent.trim()).join(' | ')]; }));
await run(page, 4000); await still(page, 400); await page.screenshot({ path: 'out67/before-reward2.png' });
await ctx.close(); await browser.close();
