// 0.29.0 and 0.29.1 (claude/smolo-mover.md v5.1, claude/smolo-moves.md): every move is drawn in stone, and Smolo goes into the body at Start
// and at rest's end, and comes out of it at every move's end, black and white; on the reward it drops into today's slot, leaves the stone copy
// and turns yellow.
import { APP_URL } from './where.mjs';
import { browser, open, run, still, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const base = { v: 2, placed: true, based: true, pebbles: 1, sessions: 1, seenDials: true, goal: 'strong', streak: 1, best: 1, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, lv: { push: 0, legs: 0, core: 0, cardio: 0 } };   // day 2: jumping jacks, then a bridge

// ---------- the figures ----------
{ const { ctx, page } = await open(URL, { follow: true }); await run(page, 300);
  const g = await page.evaluate(() => {
    const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-9999px;width:336px;height:264px'; document.body.appendChild(host);
    const C = window.SmoloCore, M = C.MOVER, F = C.FIGS, len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const draw = (p, sp) => { host.innerHTML = '<svg viewBox="8 11 84 66">' + C.moverMarkup(p, sp) + '</svg>'; return [...host.querySelectorAll('.mp')]; };
    // jumping jacks, as built in 0.29.0
    const J = M.J, jk = F.jacks.mover, out = {};
    for (const k of ['closed', 'out', 'open', 'in']) { const ps = draw(J[k], jk); out[k] = { n: ps.length, feet: ps.filter(x => x.dataset.r === '4' && x.classList.contains('c-shoe')).map(x => { const b = x.getBBox(); return b.y + b.height + .5; }), toes: [J[k].t1[1], J[k].t2[1]] }; }
    const tip = (w, e) => { const d = [w[0] - e[0], w[1] - e[1]], L = Math.hypot(d[0], d[1]); return [w[0] + d[0] / L * 2.7, w[1] + d[1] / L * 2.7]; };
    const t1 = tip(J.open.w1, J.open.e1), t2 = tip(J.open.w2, J.open.e2);
    // every figure: 16 in-betweens a step; the lowest stone, the biggest joint jump, planted hands and feet, push-up elbows
    const ids = Object.keys(F), rows = {};
    for (const id of ids) {
      const fg = F[id], sp = fg.mover, n = Math.max(1, fg.kf.length), N = 16 * n; let low = 0, jump = 0, prev = null, parts = 0;
      const sh = sp.steps || Array(n).fill(1 / n), ph = []; let acc = 0; sh.forEach(w => { for (let k = 0; k < 16; k++) ph.push(acc + w * k / 16); acc += w; }); ph.push(1);   // 16 in-betweens a step, each step its own share
      /* a STONE figure is checked as smolo-moves.md checks it: 16 even steps of each pose-to-pose blend */
      const poses = sp.kind === 'stone' && fg.kf.length > 1 ? fg.kf.flatMap((q, k) => Array.from({ length: 16 }, (_, j) => C.STONE.blend(q, fg.kf[(k + 1) % fg.kf.length], j / 16, sp.anchors[k]))).concat([fg.kf[0]]) : ph.map(x => C.figAt(x, sp));
      for (let i = 0; i < poses.length; i++) { const p = poses[i], ps = draw(p, sp); parts = ps.length;
        ps.forEach(x => { const b = x.getBBox(); low = Math.max(low, b.y + b.height - 74); });
        if (prev) { for (const j of ['hd', 's', 'h', 'e1', 'w1', 'k1', 'f1']) jump = Math.max(jump, len(p[j], prev[j])); } prev = p; }
      rows[id] = { low: +low.toFixed(2), jump: +jump.toFixed(2), parts, kind: sp.kind };
    }
    // the push-up family: the elbow on the hips' side of the shoulder-to-hand line, every frame
    const elbow = {};
    for (const id of ['incline', 'kneepush', 'pushup', 'decline']) { if (!F[id]) continue; let bad = 0; const sp = F[id].mover;
      for (let i = 0; i <= 200; i++) { const p = C.figAt(i / 200, sp), u = [p.w1[0] - p.s[0], p.w1[1] - p.s[1]], v = [p.e1[0] - p.s[0], p.e1[1] - p.s[1]], hv = [p.h[0] - p.s[0], p.h[1] - p.s[1]];
        const side = (a, b) => Math.sign(a[0] * b[1] - a[1] * b[0]); if (side(u, v) !== side(u, hv) && Math.abs(u[0] * v[1] - u[1] * v[0]) > .05) bad++; }
      elbow[id] = bad; }
    // a hand or foot the same in two poses stays put between them
    let drift = 0; const driftAt = [];
    for (const id of ids) { const fg = F[id], kf = fg.kf, sp = fg.mover; if (sp.kind !== 'stone' || kf.length < 2) continue;
      for (let s = 0; s < kf.length; s++) { const a = kf[s], b = kf[(s + 1) % kf.length];
        for (const j of ['w1', 'w2', 'f1', 'f2']) { if (len(a[j], b[j]) > .01) continue;
          for (let k = 1; k < 8; k++) { const p = C.STONE.blend(a, b, k / 8, sp.anchors[s]), d = len(p[j], a[j]); if (d > drift) { drift = d; driftAt[0] = id + ' ' + j; } } } } }
    host.remove();
    return { out, hands: Math.hypot(t1[0] - t2[0], t1[1] - t2[1]), rows, elbow, drift, driftAt, shares: M.STEPS.map(x => x[2]), ms: F.jacks.ms };
  });
  check('jumping jacks is the front mover, 16 stones, 1,150 ms a rep, shares 28 / 22 / 28 / 22', g.out.closed.n === 16 && g.ms === 1150 && g.shares.join() === '0.28,0.22,0.28,0.22', { n: g.out.closed.n, ms: g.ms, shares: g.shares });
  check('in the air (poses 2 and 4) both toes are at least 1.5 above the floor', ['out', 'in'].every(k => g.out[k].toes.every(y => 74 - y >= 1.5)), { out: g.out.out, in: g.out.in });
  check('the hands meet overhead at pose 3 (within 1.5)', g.hands <= 1.5, g.hands);
  const all = Object.entries(g.rows);
  check('every one of the app\'s ' + all.length + ' figures is drawn in stone: 16 stones each', all.length >= 70 && all.every(([, r]) => r.parts === 16), all.filter(([, r]) => r.parts !== 16));
  const under = all.filter(([, r]) => r.low > .45);
  check('no figure puts a stone more than 0.45 under the floor in any of 16 in-betweens a step (smolo-moves.md)', under.length === 0, under);
  const jumps = all.filter(([, r]) => r.jump > 4.5);
  check('no joint jumps more than 4.5 units between in-betweens, in any figure', jumps.length === 0, jumps);
  check('the push-up family\'s elbow stays on the hips\' side of the shoulder-to-hand line in every frame (no click)', Object.values(g.elbow).every(b => b === 0), g.elbow);
  check('a hand or foot that is the same in two poses does not move between them', g.drift < .02, { drift: g.drift, at: g.driftAt });
  check('the first workout\'s four moves use the side mover; jumping jacks the front mover; the rest STONE', ['squat', 'kneepush', 'plank', 'sgbridge'].every(k => g.rows[k].kind === 'side4') && g.rows.jacks.kind === 'jacks' && g.rows.climbers.kind === 'stone', ['squat', 'kneepush', 'plank', 'sgbridge', 'jacks', 'climbers'].map(k => k + ':' + g.rows[k].kind));
  await ctx.close(); }

// ---------- Start, a move's end, rest, rest's end ----------
for (const W of [320, 390]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: W, height: 760 }, state: base });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 2200); await still(page, 600);
  const w0 = await page.evaluate(() => ({ id: window.SmoloCore.session().steps[0].id, sub: window.SmoloCore.session().sub, at: window.SmoloCore.smolo().at }));
  check(W + ' px: before Go the start screen shows, and Smolo sits on Go', w0.id === 'jacks' && w0.sub === 'lead' && w0.at === 'start', w0);
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 60); await page.waitForTimeout(150);
  const w1 = await page.evaluate(() => { const svg = document.querySelector('#stage svg.fig'); return { dummy: !!svg && svg.classList.contains('dummy'), chest: !!svg && !!svg.querySelector('.mv-chest') }; });
  check(W + ' px: on Go the first move\'s body waits whole and gray, its chest included, for Smolo', w1.dummy && w1.chest, w1);
  const s1 = await page.evaluate(() => { const a = document.getElementById('smA'); return { bw: a.classList.contains('bw'), fill: getComputedStyle(a.querySelector('.pb-b')).fill }; });
  check(W + ' px: on the Go tap Smolo turns chalk on the button before it flies (no yellow touches the body)', s1.bw && !/255, 214, 10/.test(s1.fill), s1);
  await run(page, 600);
  const s2 = await page.evaluate(() => ({ on: window.SmoloCore.smolo().on, fly: getComputedStyle(document.getElementById('smF')).display, sub: window.SmoloCore.session().sub, counts: window.SmoloCore.sfxAsked().filter(n => n === 'count').length }));
  check(W + ' px: by 640 ms Smolo is the plain chest (no flying shape left) and no count has sounded yet', !s2.on && s2.fly === 'none' && s2.sub === 'into' && s2.counts === 0, s2);
  await run(page, 500); await page.waitForTimeout(250);
  const s3 = await page.evaluate(() => ({ dummy: document.querySelector('#stage svg.fig').classList.contains('dummy'), sub: window.SmoloCore.session().sub }));
  check(W + ' px: the ink has run out and the count-in has started by 1,000 ms', !s3.dummy && s3.sub === 'ready', s3);
  await run(page, 3200 + 3000);
  await page.locator('#sZones [data-a="skip"]').click(); await run(page, 100);
  const z = await page.evaluate(() => ({ zones: !document.getElementById('sZones').hidden, sub: window.SmoloCore.session().sub }));
  check(W + ' px: as the move ends the zones step back, so the ending cannot be tapped twice', !z.zones && z.sub === 'out', z);
  await run(page, 470); await page.waitForTimeout(250);
  const m = await page.evaluate(() => { const f = document.getElementById('smF'); return { fly: getComputedStyle(f).display, eyes: +f.querySelector('.f-e').getAttribute('opacity'), dummy: !!document.querySelector('svg.fig.dummy .mv-chest') }; });
  check(W + ' px: by 520 ms the chest has become Smolo, upright, its eyes open, over the gray body (chest and all)', m.fly !== 'none' && m.eyes > .9 && m.dummy, m);
  await run(page, 1000); await page.waitForTimeout(400);
  const r = await page.evaluate(() => { const a = document.getElementById('smA'), bx = a.firstChild.getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect(), b = a.querySelector('.pb-b');
    return { at: window.SmoloCore.smolo().at, bw: a.classList.contains('bw'), fill: getComputedStyle(b).fill, onBar: Math.abs(bx.bottom - bar.top) <= 1.5, fly: getComputedStyle(document.getElementById('smF')).display, ov: document.querySelectorAll('.mv-ov').length }; });
  check(W + ' px: Smolo has flown onto the rest bar, black and white (no yellow), and the gray body has gone to the card', r.at === 'rest' && r.bw && r.onBar && r.fly === 'none' && r.ov === 0 && !/255, 214, 10/.test(r.fill), r);
  await page.locator('#sZones [data-a="skiprest"]').click(); await run(page, 50);
  const nx = await page.evaluate(() => ({ sub: window.SmoloCore.session().sub, dummy: document.querySelector('#stage svg.fig').classList.contains('dummy') }));
  await run(page, 1100); await page.waitForTimeout(250);
  const nx2 = await page.evaluate(() => ({ on: window.SmoloCore.smolo().on, sub: window.SmoloCore.session().sub, dummy: document.querySelector('#stage svg.fig').classList.contains('dummy') }));
  check(W + ' px: at rest\'s end the next body waits in gray, Smolo flies into it, the ink runs out, then the count-in', nx.sub === 'into' && nx.dummy && !nx2.on && !nx2.dummy && nx2.sub === 'ready', { nx, nx2 });
  await ctx.close();
}

// ---------- the reward: Smolo drops, leaves the stone and turns yellow ----------
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 300);
  await page.evaluate(() => { const s = window.SmoloCore.session(); s.steps.splice(1); s.steps[0].amt = 5; });   // a workout of 5 s of jumping jacks
  await run(page, 1900); await page.locator('#sActions [data-a="start"]').click(); await run(page, 1200 + 3200 + 5000); await run(page, 2000);
  const save = page.locator('#sActions [data-a="feelsave"]'); if (await save.count()) { await save.click(); }
  await run(page, 200);
  const d0 = await page.evaluate(() => ({ at: window.SmoloCore.smolo().at, bw: document.getElementById('smA').classList.contains('bw'), copy: getComputedStyle(document.querySelector('#rwPile .pl:nth-child(' + 2 + ')') || document.body).visibility }));
  await run(page, 250); await page.waitForTimeout(200);
  const d1 = await page.evaluate(() => { const a = document.getElementById('smA'); return { at: window.SmoloCore.smolo().at, bw: a.classList.contains('bw'), hidden: [...document.querySelectorAll('#rwPile .pl')].filter(g => g.style.visibility === 'hidden').length }; });
  await run(page, 900); await page.waitForTimeout(300);
  const d2 = await page.evaluate(() => ({ at: window.SmoloCore.smolo().at, bw: document.getElementById('smA').classList.contains('bw') }));
  check('the reward: Smolo drops into today\'s slot in black and white; as it lands the stone copy appears and Smolo turns yellow, then hops on', d0.at === 'reward' && d0.bw && d1.hidden === 0 && !d1.bw && d2.at === 'reward' && !d2.bw, { d0, d1, d2 });
  await ctx.close(); }

// ---------- reduced motion: no flight and no morph; Smolo is simply on the bar ----------
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, reduced: true, state: base });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 1500);
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 300);   /* 0.30.2: Go on the start screen shows the first move */
  const rm = await page.evaluate(() => document.querySelectorAll('#stage .live .mp').length);
  await run(page, 3200 + 2000);
  await page.locator('#sZones [data-a="skip"]').click(); await run(page, 700); await page.waitForTimeout(250);
  const r = await page.evaluate(() => ({ phase: window.SmoloCore.session().phase, at: window.SmoloCore.smolo().at, bw: document.getElementById('smA').classList.contains('bw'), fly: document.getElementById('smF') ? getComputedStyle(document.getElementById('smF')).display : 'none' }));
  check('reduced motion: the figure still shows a pose; at the move\'s end no flight, Smolo already on the bar in black and white', rm === 16 && r.phase === 'rest' && r.at === 'rest' && r.bw && r.fly === 'none', { rm, r });
  await ctx.close(); }

check('no page errors', errors.length === 0, errors.slice(0, 5));
finish();
await browser.close();
