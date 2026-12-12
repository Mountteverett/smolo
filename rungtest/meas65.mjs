import { browser, open, run, still } from './lib6.mjs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, seenDials: true, goal: 'strong', char: 'ace', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 }, tapHints: 5 };
const probe = await open(URL, { state: base }); const ids = await probe.page.evaluate(() => Object.entries(window.RungCore.MOVES).map(([k, m]) => [k, m.kind])); await probe.ctx.close();
const work = {}, top = {}; ids.forEach(([k, kind]) => { work[k] = kind === 'reps' ? 10 : 30; top[k] = kind === 'reps' ? 12 : 40; });
const tapA = (page, a) => page.locator('#session [data-a="' + a + '"]').click();
for (const h of [844, 667, 600, 548]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, dark: true, viewport: { width: 390, height: h }, state: Object.assign({}, base, { lv: L(2), work, top }) });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
  for (let g = 0; g < 900; g++) { const acts = await page.evaluate(() => [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a));
    if (acts.includes('maxdone')) break; if (acts.includes('start')) { await tapA(page, 'start'); await run(page, 600); } else if (acts.includes('skiprest')) await tapA(page, 'skiprest'); else await run(page, 700); await run(page, 40); }
  await run(page, 3300 + 9 * 2800); await still(page, 200);
  console.log(h, JSON.stringify(await page.evaluate(() => { const b = document.getElementById('sBody'), r = e => { const x = e && e.getBoundingClientRect(); return x ? [Math.round(x.top), Math.round(x.bottom)] : null; }; return { over: b.scrollHeight - b.clientHeight, body: r(b), stage: r(document.getElementById('stage')), dose: r(document.querySelector('.dose')), bar: r(document.getElementById('bar')), marks: r(document.getElementById('marks')), acts: r(document.getElementById('sActions')) }; })));
  await ctx.close();
}
await browser.close();
