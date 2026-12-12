// 0.26.0 slice E: a move in progress, a long-named move, an all-out set, in light; one in dark.
import { browser, open, run, still, errors } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const mk = (rung, lv, extra) => Object.assign({ v: 2, placed: true, based: true, rung, xp: 640, sessions: rung, seenPlans: true, goal: 'strong', streak: 4, best: 4, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 }, tapHints: 5, mode: 'program', lv: L(lv) }, extra || {});
const shots = [];
async function walk(tag, state, dark, wants) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, dark, viewport: { width: 390, height: 844 }, state });
  await run(page, 600);
  await page.locator('#todayBtn').click(); await run(page, 600);
  const seen = {};
  for (let guard = 0; guard < 500 && Object.keys(seen).length < wants.length; guard++) {
    const st = await page.evaluate(() => { const s = document.getElementById('session'); if (s.hidden) return { a: 'closed' }; const q = x => document.querySelector('#session ' + x); const b = q('#mvBack'); return { a: q('[data-a="start"]') ? 'start' : (q('[data-a="maxdone"]') ? 'max' : (q('[data-a="skiprest"]') ? 'rest' : (q('[data-a="feelsave"]') ? 'feel' : (q('[data-a="close"]') ? 'reward' : 'run')))), name: q('.s-name') ? q('.s-name').textContent : '', back: b ? b.className + ':' + b.textContent : '', n: q('#doseN') ? q('#doseN').textContent : '' }; });
    if (st.a === 'closed' || st.a === 'reward' || st.a === 'feel') break;
    if (st.a === 'start') { await page.locator('#session [data-a="start"]').click(); await run(page, 3300); continue; }
    if (st.a === 'rest') { await page.locator('#session [data-a="skiprest"]').click(); await run(page, 300); continue; }
    for (const w of wants) {
      if (seen[w]) continue;
      const hit = (w === 'max' && st.a === 'max') || (w === 'move' && st.a === 'run' && st.back && !/ ao/.test(st.back)) || (w === 'long' && st.a === 'run' && st.name.length > 16) || (w === 'num' && /num/.test(st.back));
      if (hit) { await run(page, w === 'max' ? 9000 : 2500); await still(page, 350); await page.screenshot({ path: 'out67/e-' + tag + '-' + w + '.png' }); seen[w] = st.name + ' | ' + st.back.slice(0, 40); shots.push(tag + '-' + w); }
    }
    if (st.a === 'max') { await page.locator('#session [data-a="maxdone"]').click(); await run(page, 600); continue; }
    await run(page, 1500);
  }
  console.log(tag, JSON.stringify(seen));
  await ctx.close();
}
await walk('a', mk(6, 1), false, ['move', 'long']);
await walk('b', mk(12, 2, { top: {} }), false, ['max', 'long']);
await walk('c', mk(12, 2), true, ['max']);
console.log('shots', shots.join(' '), 'errors', errors);
await browser.close();
