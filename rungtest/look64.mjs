// A picture of a sheet mid-pull, for Everett.
import { browser, open, run, still } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const base = { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, seenDials: true, goal: 'strong', char: 'rio', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 }, lv: { push: 1, legs: 1, core: 1, cardio: 1 } };
const { ctx, page } = await open(URL, { kept: true, dark: true, viewport: { width: 390, height: 844 }, state: base });
await run(page, 500); await page.locator('#chipXp').click(); await run(page, 1800); await still(page, 450);
await page.screenshot({ path: 'out17/t64-1-sheet.png' });
const top = await page.evaluate(() => Math.round(document.querySelector('#scrim .sheet').getBoundingClientRect().top));
const cdp = await page.context().newCDPSession(page), pt = (x, y) => [{ x, y }];
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(195, top + 14) });
for (let i = 1; i <= 6; i++) { await page.clock.runFor(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(195, top + 14 + 30 * i) }); }
await still(page, 200); await page.screenshot({ path: 'out17/t64-2-pulled.png' });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await still(page, 110);
await page.screenshot({ path: 'out17/t64-3-leaving.png' });
await ctx.close(); await browser.close();
