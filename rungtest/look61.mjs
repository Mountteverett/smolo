// 0.25.1 design look: Today in both modes, a workout's first screen, a running move with the hint, held, rest word, rest next.
import { browser, open, run, still } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, goal: 'strong', char: 'rio', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 } };
const tag = process.argv[2] || 'a', vp = { width: 390, height: +(process.argv[3] || 844) };
const shot = async (page, n) => { await still(page, 350); await page.screenshot({ path: 'out17/t61-' + tag + '-' + n + '.png' }); };
const acts = page => page.evaluate(() => [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join());
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: vp, state: Object.assign({}, base, { lv: L(1), mode: 'program' }) });
  await run(page, 500); await shot(page, '1-today-prog');
  await page.locator('#todayBtn').click(); await run(page, 2600); await shot(page, '3-first'); console.log('first', await acts(page));
  await page.locator('#session [data-a="start"]').click(); await run(page, 3200 + 1200); await shot(page, '4-run-hint'); console.log('run', await acts(page));
  await run(page, 4000); await page.mouse.click(195, 300); await run(page, 500); await shot(page, '5-held'); console.log('held', await acts(page));
  await page.mouse.click(195, 300); await run(page, 500);
  for (let g = 0; g < 60; g++) { if (await page.evaluate(() => !!document.querySelector('#session .resttake'))) break; await run(page, 2000); }
  await run(page, 1500); await shot(page, '6-rest-word'); console.log('rest', await acts(page), await page.evaluate(() => document.getElementById('doseN').textContent));
  await run(page, 4000); await shot(page, '7-rest-next');
  await page.mouse.click(195, 300); await run(page, 500); await shot(page, '8-rest-held'); console.log('rest held', await acts(page));
  await ctx.close(); }
{ const { ctx, page } = await open(URL, { kept: true, follow: true, dials: false, viewport: vp, state: Object.assign({}, base, { lv: L(1), mode: 'custom', seenDials: true }) });
  await run(page, 500); await shot(page, '2-today-cust'); await ctx.close(); }
await browser.close();
