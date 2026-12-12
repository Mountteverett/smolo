// 0.26.0 slice B: the line figure, close: a move in progress (side), a front move, and dark.
import { browser, open, run, still, errors } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 6, xp: 640, sessions: 6, seenPlans: true, goal: 'strong', char: 'rio', streak: 4, best: 4, lastDone: '2026-12-10', xpByDate: { '2026-12-10': 50 }, tapHints: 5, mode: 'program', lv: L(1) };
for (const dark of [false, true]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, dark, viewport: { width: 390, height: 844 }, state: base });
  await run(page, 600);
  await page.locator('#todayBtn').click(); await run(page, 3600); 
  const st = page.locator('#session [data-a="start"]'); if (await st.count()) { await st.click(); }
  await run(page, 9000); await still(page, 400); await page.screenshot({ path: 'out67/b-move' + (dark ? '-dark' : '') + '.png' });
  if (!dark) { await run(page, 24500); await still(page, 300); await run(page, 6500); await still(page, 300); await page.screenshot({ path: 'out67/b-next.png' });
    await run(page, 14000); await still(page, 300); await page.screenshot({ path: 'out67/b-move2.png' }); }
  await ctx.close();
}
console.log('errors', errors);
await browser.close();
