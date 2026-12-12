// Two pictures of the jumping jack on its own screen: arms out at the sides (halfway up) and hands together overhead.
import { browser, open, run, still } from './lib6.mjs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
let done = false;
for (let rung = 0; rung < 14 && !done; rung++) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, prep: true, dark: true, viewport: { width: 390, height: 844 }, state: { v: 2, placed: true, based: true, rung, xp: 400, sessions: 8, seenPlans: true, seenDials: true, goal: 'strong', char: 'ace', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 }, tapHints: 5, lv: L(1) } });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 2900); await still(page, 500);
  const name = await page.evaluate(() => (document.querySelector('#session .s-name') || {}).textContent || '');
  if (name === 'Jumping jacks') {
    const arms = () => page.evaluate(() => { const e = [...document.querySelectorAll('#stage .live .cj')].slice(12, 16).map(x => x.getBBox()); return [Math.max(...e.map(b => b.x + b.width)) - Math.min(...e.map(b => b.x)), Math.min(...e.map(b => b.y))]; });
    let best = [0, 0], top = [99, 0]; const seen = [];
    for (let k = 0; k < 115; k++) { await run(page, 10); const a = await arms(); seen.push(a); if (a[0] > best[0]) best = [a[0], k]; if (a[1] < 20 && a[0] < top[0]) top = [a[0], k]; }   // top: hands overhead and closest together
    // one more loop round, stopping on the widest frame, then on the highest
    for (let k = 0; k < 115; k++) { await run(page, 10); const a = await arms(); if (Math.abs(a[0] - best[0]) < .4) { await still(page, 120); await page.screenshot({ path: 'out65/jack-mid.png' }); break; } }
    for (let k = 0; k < 230; k++) { await run(page, 10); const a = await arms(); if (a[1] < 20 && Math.abs(a[0] - top[0]) < .15) { await still(page, 120); await page.screenshot({ path: 'out65/jack-top.png' }); break; } }
    console.log('rung', rung, 'widest', best[0].toFixed(1), 'highest', top[0].toFixed(1)); done = true;
  }
  await ctx.close();
}
if (!done) console.log('no workout opened on jumping jacks');
await browser.close();
