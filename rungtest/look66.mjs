// 0.25.4 words pass (the copy chat's look65.mjs, kept as look66.mjs because look65.mjs here is the all-out set's): the same stops in the old build and the new one, for a before-and-after sheet.
// usage: node look66.mjs <file url> <tag>
import { browser, open, run, still } from './lib6.mjs';
const URL = process.argv[2], TAG = process.argv[3] || 'new';
const base = { v: 2, placed: true, based: true, rung: 2, xp: 60, sessions: 2, seenPlans: true, seenDials: true, goal: 'strong', goals: ['strong'], char: 'rio', streak: 2, best: 2, lastDone: '2026-12-09', xpByDate: { '2026-12-09': 30 }, lv: { push: 0, legs: 0, core: 0, cardio: 0 }, taps: 1 };
const shot = (page, n) => page.screenshot({ path: 'out65/w66-' + TAG + '-' + n + '.png' });
const txt = page => page.evaluate(() => ({ body: document.getElementById('sBody').innerText.replace(/\s+/g, ' ').trim(), act: document.getElementById('sActions').innerText.replace(/\s+/g, ' ').trim(), say: (document.getElementById('say') || {}).textContent || '' }));
for (const vp of [{ width: 390, height: 844 }, { width: 375, height: 548 }]) {
  const tall = vp.height > 700, t = tall ? '' : '-short';
  const { ctx, page } = await open(URL, { kept: true, viewport: vp, state: base });
  await run(page, 500);
  await page.locator('#todayBtn').click(); await run(page, 4200); await still(page, 300);
  await shot(page, '1-first' + t); console.log(TAG + t, 'first', JSON.stringify(await txt(page)));
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 5200); await still(page, 200);
  await shot(page, '2-running' + t); console.log(TAG + t, 'running', JSON.stringify(await txt(page)));
  if (TAG === 'new') { const h = page.locator('#sActions [data-a="how"]'); if (await h.count()) { await h.click(); await run(page, 600); await still(page, 450); await shot(page, '3-how' + t); console.log(TAG + t, 'how', JSON.stringify(await page.evaluate(() => document.querySelector('#scrim .sheet').innerText.replace(/\s+/g, ' ').trim()))); await page.locator('#scrim [data-a="x"]').click(); await run(page, 500); await still(page, 300); } }
  // on to the first rest, then let the next move take the screen
  for (let g = 0; g < 400; g++) { const rest = await page.evaluate(() => !!document.querySelector('#sBody .resttake')); if (rest) break; await run(page, 500); }
  await run(page, 1200); await still(page, 300); await shot(page, '4-rest' + t);
  await run(page, 5200); await still(page, 400); await shot(page, '5-next' + t); console.log(TAG + t, 'next', JSON.stringify(await txt(page)));
  await ctx.close();
}
// setup's first screen
{ const { ctx, page } = await open(URL, { kept: true, viewport: { width: 390, height: 844 } });
  await run(page, 6000); await still(page, 500); await shot(page, '6-setup'); console.log(TAG, 'setup', JSON.stringify(await page.evaluate(() => (document.querySelector('#scrim .sheet') || document.body).innerText.replace(/\s+/g, ' ').trim().slice(0, 200)))); await ctx.close(); }
await browser.close();
