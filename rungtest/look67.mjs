// Pictures for 0.25.3: the all-out set, from the rest before it to past the partner. Usage: node look65.mjs [tag] [url]
import { browser, open, run, still } from './lib6.mjs';
import fs from 'fs';
const TAG = process.argv[2] || 'after', URL = process.argv[3] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, seenDials: true, goal: 'strong', char: 'ace', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 }, tapHints: 5 };
const ui = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(), name: (q('.s-name') || {}).textContent || '', n: (document.getElementById('doseN') || {}).textContent, u: (document.getElementById('doseU') || {}).textContent || '', rest: !!q('.resttake'), nx: (q('.rt-amt') || {}).textContent || '', card: document.getElementById('sCard').hidden ? '' : document.getElementById('sCard').dataset.word, btn: (q('#sActions .btn.primary') || {}).textContent || '', marks: [...document.querySelectorAll('#marks .mrk')].map(m => m.dataset.k + ':' + m.dataset.v + (m.classList.contains('on') ? '*' : '') + (m.classList.contains('hid') ? '~' : '')).join(' ') }; });
const tapA = (page, a) => page.locator('#session [data-a="' + a + '"]').click();
// every move gets a working amount and a best, so whichever one the plan makes all-out has marks to show
const probe = await open(URL, { state: base }); const ids = await probe.page.evaluate(() => Object.entries(window.RungCore.MOVES).map(([k, m]) => [k, m.kind])); await probe.ctx.close();
const work = {}, top = {}; ids.forEach(([k, kind]) => { work[k] = kind === 'reps' ? 10 : 30; top[k] = kind === 'reps' ? 12 : 40; });
async function toMaxRest(page) { for (let g = 0; g < 900; g++) { const s = await ui(page), a = s.acts.split(',');
  if (a.includes('feelsave')) return false;
  if (s.rest && /All out|Max set/.test(s.nx)) return true;
  if (a.includes('maxdone')) { await run(page, 3300 + 4000); await tapA(page, 'maxdone'); }
  else if (a.includes('start')) { await tapA(page, 'start'); await run(page, 600); } else if (a.includes('skiprest')) await tapA(page, 'skiprest'); else if (a.includes('stophold')) { await run(page, 5000); await tapA(page, 'stophold'); } else if (a.includes('done')) await tapA(page, 'done'); else if (a.includes('counted')) { await tapA(page, 'counted'); await run(page, 100); await tapA(page, 'plus5'); await tapA(page, 'savecount'); } else await run(page, 700);
  await run(page, 40); } return false; }
const sets = (process.argv[4] || 'd844,l844,d667,d548,self,nobest').split(',');
for (const set of sets) {
  const dark = set[0] !== 'l', h = +(set.match(/\d+/) || [844])[0], follow = set !== 'self';
  const { ctx, page } = await open(URL, { kept: true, follow, program: true, dials: false, dark, viewport: { width: 390, height: h }, state: Object.assign({}, base, { lv: L(2), work, top: set === 'nobest' ? {} : top }) });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
  const shot = async n => { await page.screenshot({ path: `out65/${TAG}-${set}-${n}.png` }); fs.writeFileSync(`out65/${TAG}-${set}-${n}.svg`, await page.evaluate(() => { const s = document.querySelector('#stage svg'); return s ? s.outerHTML : ''; })); console.log(set, n, JSON.stringify(await ui(page))); };
  if (!(await toMaxRest(page))) { console.log(set, 'no all-out set found'); await ctx.close(); continue; }
  await run(page, 5600); await still(page, 450); await shot('0rest');
  await tapA(page, 'skiprest'); await run(page, 260); await still(page, 700); await shot('1card');
  if (follow) {
    await run(page, 1500); await still(page, 500); await run(page, 600); await still(page, 120); await shot('2getset');
    for (let k = 0; k < 200; k++) { if (/^\d+$/.test((await ui(page)).n) && (await ui(page)).u !== 'get set' && Number((await ui(page)).n) >= 4) break; await run(page, 200); } await still(page, 150); await shot('3run');
    for (let k = 0; k < 400; k++) { const x = await ui(page); if (Number(x.n) >= 12) break; await run(page, 200); } await still(page, 350); await shot('4set');
    for (let k = 0; k < 400; k++) { const x = await ui(page); if (/ does \d+$| holds \d+$/.test(x.u)) break; await run(page, 200); } await still(page, 350); await shot('5best');
    for (let k = 0; k < 400; k++) { const x = await ui(page); if (/^past /.test(x.u)) break; await run(page, 200); } await still(page, 350); await shot('6past');
    for (let k = 0; k < 400; k++) { if (await page.evaluate(() => { const b = document.getElementById('say'); return !!b && !b.hidden && /Stopped\?/.test(b.textContent); })) break; await run(page, 100); } await still(page, 450); await shot('8nudge');
    // catch the ring mid-flight: wait for the next rep, then a tenth of a second of real time
    const n0 = (await ui(page)).n; for (let k = 0; k < 100; k++) { if ((await ui(page)).n !== n0) break; await run(page, 50); } await still(page, 180); await shot('7ring');
  } else { await run(page, 2200); await still(page, 500); await shot('2idle'); await tapA(page, 'counted'); await run(page, 200); await still(page, 300); await shot('3enter'); }
  await ctx.close();
}
await browser.close();
