// Before pictures for 0.25.3: the max set as it is live, and the jumping jack through one loop.
import { browser, open, run, still } from './lib6.mjs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html', TAG = process.argv[3] || 'before';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, seenDials: true, goal: 'strong', char: 'ace', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 } };
const ui = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(), name: (q('.s-name') || {}).textContent || '', n: (document.getElementById('doseN') || {}).textContent, u: (document.getElementById('doseU') || {}).textContent || '', rest: !!q('.resttake'), sub: window.RungCore && 0 }; });
const tapA = (page, a) => page.locator('#session [data-a="' + a + '"]').click();
for (const dark of [true, false]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, dark, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2), work: { squat: 12, pushup: 8 }, top: { squat: 14 } }) });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
  let shots = 0, seenRestBefore = false;
  for (let g = 0; g < 900 && shots < 1; g++) { const s = await ui(page); const a = s.acts.split(',');
    if (a.includes('feelsave')) break;
    if (a.includes('maxdone')) {
      const m = dark ? 'd' : 'l';
      await still(page, 300); await page.screenshot({ path: `out65/${TAG}-${m}-1-getset.png` }); console.log('getset', JSON.stringify(s));
      await run(page, 3300); await still(page, 200); await page.screenshot({ path: `out65/${TAG}-${m}-2-first.png` }); console.log('first', JSON.stringify(await ui(page)));
      for (let k = 0; k < 400; k++) { const x = await ui(page); if (Number(x.n) >= 8) break; await run(page, 300); }
      await still(page, 200); await page.screenshot({ path: `out65/${TAG}-${m}-3-mid.png` }); console.log('mid', JSON.stringify(await ui(page)));
      for (let k = 0; k < 400; k++) { const x = await ui(page); if (/past your set/.test(x.u)) break; await run(page, 300); }
      await still(page, 200); await page.screenshot({ path: `out65/${TAG}-${m}-4-past.png` }); console.log('past', JSON.stringify(await ui(page)));
      for (let k = 0; k < 400; k++) { const x = await ui(page); if (/new best/.test(x.u)) break; await run(page, 300); }
      await still(page, 200); await page.screenshot({ path: `out65/${TAG}-${m}-5-best.png` }); console.log('best', JSON.stringify(await ui(page)));
      shots++; break; }
    if (a.includes('start')) { await tapA(page, 'start'); await run(page, 600); } else if (a.includes('skiprest')) { const nx = await page.evaluate(() => { const e = document.querySelector('#session .rt-amt'); return e ? e.textContent : ''; }); if (/Max set/.test(nx) && !seenRestBefore) { seenRestBefore = true; await run(page, 5600); await still(page, 400); await page.screenshot({ path: `out65/${TAG}-${dark ? 'd' : 'l'}-0-restnext.png` }); } await tapA(page, 'skiprest'); } else if (a.includes('stophold')) { await run(page, 5000); await tapA(page, 'stophold'); } else await run(page, 700); await run(page, 40); }
  await ctx.close();
}
await browser.close();
