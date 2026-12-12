// 0.25.2 design look: the goal step, the length step, the goal sheet on You.
import { browser, open, run, still } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const tag = process.argv[2] || 'a', vp = { width: 390, height: +(process.argv[3] || 844) }, dark = process.argv[4] === 'dark';
const shot = async (page, n) => { await still(page, 450); await page.screenshot({ path: 'out17/t63-' + tag + '-' + n + '.png' }); };
{ const { ctx, page } = await open(URL, { viewport: vp, dark, state: { v: 2 } });
  await run(page, 900); await still(page, 300);
  console.log('kind', await page.evaluate(() => document.getElementById('scrim').dataset.kind));
  await page.locator('#scrim .charcard').first().click(); await run(page, 600);
  await shot(page, '1-goals');
  for (const g of ['stress', 'strong', 'back']) { await page.locator('#scrim [data-goal="' + g + '"]').click(); await run(page, 200); }
  await shot(page, '2-goals-picked');
  console.log('goals', await page.evaluate(() => JSON.parse(localStorage.getItem('rung.progress.v1')).goals + ' / ' + JSON.parse(localStorage.getItem('rung.progress.v1')).goal));
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 600);
  for (let k = 0; k < 5; k++) { await page.locator('#scrim .ci-pane [data-v]').first().click(); await run(page, 600); }
  await shot(page, '3-where');
  const nx = page.locator('#scrim .ci-pane [data-a="next"]'); if (await nx.count()) { await nx.click(); await run(page, 600); }
  await shot(page, '4-length');
  await page.locator('#scrim [data-mins="10"]').click(); await run(page, 600); await shot(page, '5-program');
  await ctx.close(); }
{ const { ctx, page } = await open(URL, { kept: true, viewport: vp, dark, state: { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, seenDials: true, goal: 'strong', char: 'rio', streak: 2, best: 2, lv: { push: 1, legs: 1, core: 1, cardio: 1 } } });
  await run(page, 500); await page.locator('#buddy').click(); await run(page, 600);
  await page.locator('#you [data-a="goal"]').click(); await run(page, 500); await shot(page, '6-you-goals');
  await page.locator('#scrim [data-goal="health"]').click(); await run(page, 200); await shot(page, '7-you-goals-2');
  await ctx.close(); }
await browser.close();
