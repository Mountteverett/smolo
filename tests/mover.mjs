// 0.29.0 (claude/smolo-mover.md v3): jumping jacks drawn as the mover, a person built from stones, and its move end: the chest stone turns into
// the black and white Smolo, which pops off into the rest card (or away, after a last move) with no cut. Only jumping jacks is the mover.
import { APP_URL } from './where.mjs';
import { browser, open, run, still, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const base = { v: 2, placed: true, based: true, pebbles: 1, sessions: 1, seenDials: true, goal: 'strong', streak: 1, best: 1, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, lv: { push: 0, legs: 0, core: 0, cardio: 0 } };   // day 2: jumping jacks, then a bridge

// ---------- the figure ----------
{ const { ctx, page } = await open(URL, { follow: true }); await run(page, 300);
  const g = await page.evaluate(() => {
    // draw a pose into a throwaway svg and measure each part
    const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-9999px;width:336px;height:264px'; document.body.appendChild(host);
    const C = window.SmoloCore, M = C.MOVER, measure = p => { host.innerHTML = '<svg viewBox="8 11 84 66">' + C.moverMarkup(p) + '</svg>'; const ps = [...host.querySelectorAll('.mp')]; return { n: ps.length, feet: ps.filter((x, i) => i === 2 || i === 5).map(x => { const b = x.getBBox(); return b.y + b.height + .5; }), chestEyes: host.querySelector('.mv-eyes').getAttribute('opacity') }; };
    const J = M.J, out = {};
    for (const k of ['closed', 'out', 'open', 'in']) out[k] = Object.assign(measure(J[k]), { toes: [J[k].t1[1], J[k].t2[1]] });
    let low = 0; for (let i = 0; i <= 400; i++) { const p = M.at(i / 400), m = measure(p); low = Math.max(low, ...m.feet, p.t1[1], p.t2[1]); }
    const tip = (w, e) => { const d = [w[0] - e[0], w[1] - e[1]], L = Math.hypot(d[0], d[1]); return [w[0] + d[0] / L * 2.7, w[1] + d[1] / L * 2.7]; };
    const t1 = tip(J.open.w1, J.open.e1), t2 = tip(J.open.w2, J.open.e2);
    const same = (a, b) => Math.max(...Object.keys(a).map(k => Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1])));   // the arms are turned about the shoulder, so they land within a hair
    host.remove();
    return { out, low, hands: Math.hypot(t1[0] - t2[0], t1[1] - t2[1]), steps: [same(M.at(0), J.closed), same(M.at(.28), J.out), same(M.at(.5), J.open), same(M.at(.78), J.in)], shares: M.STEPS.map(x => x[2]), fig: { mover: !!C.FIGS.jacks.mover, ms: C.FIGS.jacks.ms } }; });
  check('the mover is 16 stones, and jumping jacks uses it at 1,150 ms a rep', g.out.closed.n === 16 && g.fig.mover && g.fig.ms === 1150, { n: g.out.closed.n, fig: g.fig });
  check('in the air (poses 2 and 4) both toes are at least 1.5 above the floor and no foot touches it', ['out', 'in'].every(k => g.out[k].toes.every(y => 74 - y >= 1.5) && g.out[k].feet.every(y => y < 74)), { out: g.out.out, in: g.out.in });
  check('landed (poses 1 and 3) each foot\'s lowest point is within 0.3 of the floor', ['closed', 'open'].every(k => g.out[k].feet.every(y => Math.abs(y - 74) <= .3)), { closed: g.out.closed.feet, open: g.out.open.feet });
  check('over a whole rep, sampled 400 times, nothing goes through the floor', g.low <= 74.3, g.low);
  check('the hands meet overhead at pose 3 (within 1.5)', g.hands <= 1.5, g.hands);
  check('the four steps keep their shares (28, 22, 28, 22): out at 28%, open at 50%, in at 78% of the rep, each step ends on its pose (no jump between steps)', g.shares.join() === '0.28,0.22,0.28,0.22' && g.steps.every(d => d <= .01), { steps: g.steps, shares: g.shares });
  check('during a move the chest has no eyes', g.out.out.chestEyes === '0');
  await ctx.close(); }

// ---------- a move end, into rest ----------
for (const W of [320, 390]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: W, height: 760 }, state: base });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 2200); await still(page, 600);
  const first = await page.evaluate(() => ({ id: window.SmoloCore.session().steps[0].id, mover: !!document.querySelector('#stage .mvr'), parts: document.querySelectorAll('#stage .live .mp').length }));
  check(W + ' px: day 2 opens on jumping jacks, drawn as the mover', first.id === 'jacks' && first.mover && first.parts === 16, first);
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 3200 + 4000);
  await page.locator('#sZones [data-a="skip"]').click(); await run(page, 100);
  const z = await page.evaluate(() => ({ zones: !document.getElementById('sZones').hidden, sub: window.SmoloCore.session().sub }));
  check(W + ' px: as the move ends the zones step back, so the ending cannot be tapped twice', !z.zones && z.sub === 'out', z);
  await run(page, 400);
  const m = await page.evaluate(() => { const f = document.querySelector('.mv-ov .fig'), c = f && f.querySelector('.mv-chest'), a = document.getElementById('smA');
    return { morphed: !!(c && c.classList.contains('smolo')), handed: c && c.style.opacity === '0', dummy: !!(f && f.classList.contains('dummy')), bw: a.classList.contains('bw'), eyes: a.querySelectorAll('.pb-e').length, at: window.SmoloCore.smolo().at, phase: window.SmoloCore.session().phase }; });
  check(W + ' px: within 480 ms the chest has turned into Smolo, black and white with its eyes, and left the gray dummy; the rest card is up underneath', m.morphed && m.handed && m.dummy && m.bw && m.eyes === 2 && m.phase === 'rest' && (m.at === 'chest' || m.at === 'rest'), m);
  await page.waitForTimeout(700); await run(page, 600); await still(page, 400);
  const r = await page.evaluate(() => { const a = document.getElementById('smA'), bx = a.firstChild.getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect(), b = a.querySelector('.pb-b');
    return { at: window.SmoloCore.smolo().at, bw: a.classList.contains('bw'), fill: getComputedStyle(b).fill, accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), onBar: Math.abs(bx.bottom - bar.top) <= 1.5, shut: a.classList.contains('shut'), ov: document.querySelectorAll('.mv-ov').length }; });
  check(W + ' px: by 1,060 ms Smolo has hopped onto the rest bar, black and white (no yellow), eyes closed, and the dummy is gone', r.at === 'rest' && r.bw && r.onBar && r.shut && r.ov === 0 && !/255, 214, 10/.test(r.fill), r);
  await page.locator('#sZones [data-a="skiprest"]').click(); await run(page, 50);
  const nx = await page.evaluate(() => ({ s: window.SmoloCore.smolo(), bw: document.getElementById('smA').classList.contains('bw') }));
  check(W + ' px: at rest\'s end Smolo leaves as the next move grows in', !nx.s.on, nx);
  await ctx.close();
}

// ---------- jumping jacks as the last move: Smolo pops off into the next card ----------
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 300);
  await page.evaluate(() => { const s = window.SmoloCore.session(); s.steps.splice(1); s.steps[0].amt = 5; });   // a workout of 5 s of jumping jacks
  await run(page, 1900); await page.locator('#sActions [data-a="start"]').click(); await run(page, 3200 + 5000); await run(page, 500);
  const e = await page.evaluate(() => ({ phase: (window.SmoloCore.session() || {}).phase, at: window.SmoloCore.smolo().at, ov: document.querySelectorAll('.mv-ov').length }));
  check('after a last move the next card comes up under the figure, and Smolo hops off it and goes', e.phase !== 'move' && e.at === '' && e.ov === 1, e);
  await page.waitForTimeout(500); await run(page, 50);
  check('and the figure\'s layer is gone after it', (await page.evaluate(() => document.querySelectorAll('.mv-ov').length)) === 0);
  await ctx.close(); }

// ---------- reduced motion: no morph and no hop; Smolo is simply on the bar ----------
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, reduced: true, state: base });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 1500);
  const rm = await page.evaluate(() => document.querySelectorAll('#stage .live .mp').length);
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 3200 + 2000);
  await page.locator('#sZones [data-a="skip"]').click(); await run(page, 700); await page.waitForTimeout(250);
  const r = await page.evaluate(() => ({ phase: window.SmoloCore.session().phase, at: window.SmoloCore.smolo().at, bw: document.getElementById('smA').classList.contains('bw'), morphed: !!document.querySelector('.mv-chest.smolo') }));
  check('reduced motion: the mover still shows a pose; at the move\'s end no morph and no hop, Smolo already on the bar in black and white', rm === 16 && r.phase === 'rest' && r.at === 'rest' && r.bw && !r.morphed, { rm, r });
  await ctx.close(); }

check('no page errors', errors.length === 0, errors.slice(0, 5));
finish();
await browser.close();
