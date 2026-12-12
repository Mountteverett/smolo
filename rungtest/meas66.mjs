// 0.25.4: does the cue line fit? Before a move, in the rest that leads to a move, and the How sheet, at four phone heights.
import { browser, open, run, still } from './lib6.mjs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, seenDials: true, goal: 'strong', char: 'ace', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 }, tapHints: 5 };
const tapA = (page, a) => page.locator('#session [data-a="' + a + '"]').click();
const M = () => { const b = document.getElementById('sBody'), vh = innerHeight, r = e => { const x = e && e.getBoundingClientRect(); return x && x.height ? [Math.round(x.top), Math.round(x.bottom)] : null; }, q = s => document.querySelector(s);
  const acts = [...document.querySelectorAll('#sActions [data-a]')].map(e => { const x = e.getBoundingClientRect(); return e.dataset.a + ':' + Math.round(x.width) + 'x' + Math.round(x.height) + (x.bottom > vh + 0.5 ? ' OFF' : ''); });
  const cue = q('#sBody .cue'), tip = q('#session .rt-tip'), s = document.getElementById('scrim'), sh = s && !s.hidden ? s.querySelector('.sheet') || s.firstElementChild : null;
  return { over: b.scrollHeight - b.clientHeight, cue: cue && getComputedStyle(cue).display !== 'none' ? [cue.textContent, r(cue)] : null, tip: tip ? [tip.textContent, r(tip), getComputedStyle(q('#session .rt-next')).opacity] : null, stage: r(document.getElementById('stage')), acts, sheet: sh ? [r(sh), sh.scrollHeight - sh.clientHeight] : null }; };
for (const h of [844, 667, 600, 548]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: h }, state: Object.assign({}, base, { lv: L(2) }) });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 900); await still(page, 150);
  console.log(h, 'idle', JSON.stringify(await page.evaluate(M)));
  await tapA(page, 'how'); await run(page, 700); await still(page, 200); console.log(h, 'how ', JSON.stringify(await page.evaluate(M))); if (h === 548 || h === 844) await page.screenshot({ path: 'out65/m66-how-' + h + '.png' });
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 500);
  await tapA(page, 'start'); await run(page, 6000); await still(page, 150); console.log(h, 'run ', JSON.stringify(await page.evaluate(M))); if (h === 548) await page.screenshot({ path: 'out65/m66-run-' + h + '.png' });
  for (let g = 0; g < 400; g++) { const a = await page.evaluate(() => [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a)); if (a.includes('skiprest')) break; if (a.includes('start')) { await tapA(page, 'start'); } await run(page, 900); }
  await run(page, 6500); await still(page, 300); console.log(h, 'rest', JSON.stringify(await page.evaluate(M))); if (h === 548 || h === 844) await page.screenshot({ path: 'out65/m66-rest-' + h + '.png' });
  await ctx.close();
}
await browser.close();
