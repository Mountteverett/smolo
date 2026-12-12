// 0.26.0 slice C: Today with the pile, the Trail, and the reward.
import { browser, open, run, still, errors, playThrough } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const mk = (rung, extra) => Object.assign({ v: 2, placed: true, based: true, rung, xp: 640, sessions: rung, seenPlans: true, goal: 'strong', char: 'rio', streak: 4, best: 4, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50, '2026-12-05': 30, '2026-12-03': 30 }, tapHints: 5, mode: 'program', lv: L(1) }, extra || {});
const shots = [];
async function one(name, state, fn, vp) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: vp || { width: 390, height: 844 }, state });
  await run(page, 600); await still(page, 300);
  if (fn) await fn(page);
  await page.screenshot({ path: 'out67/c-' + name + '.png' }); shots.push(name);
  await ctx.close();
}
await one('today6', mk(6));
await one('today0', mk(0, { streak: 0, xp: 0, xpByDate: {}, lastDone: null }));
await one('today19', mk(19));
await one('trail', mk(16), async page => { await page.locator('#nav [data-tab="ladder"]').click(); await run(page, 500); await still(page, 300); });
await one('today-short', mk(6), null, { width: 375, height: 600 });
// the reward: play a workout through on the fake clock
await one('reward', mk(6), async page => {
  await page.locator('#smolo').click(); await run(page, 600);
  let r = await playThrough(page);
  if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 60); }
  await run(page, 300); await still(page, 200); await page.screenshot({ path: 'out67/c-reward-mid.png' });
  await run(page, 1800); await still(page, 300);
});
// a full stack: the tenth pebble
await one('reward10', mk(9), async page => {
  await page.locator('#smolo').click(); await run(page, 600);
  let r = await playThrough(page);
  if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 60); }
  await run(page, 900); await still(page, 200); await page.screenshot({ path: 'out67/c-reward10-mid.png' });
  await run(page, 1800); await still(page, 300);
});
console.log('shots', shots.join(' '), 'errors', errors);
await browser.close();
