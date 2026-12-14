import { APP_URL } from './where.mjs';
// Levels: the same ladder at four levels per area. Rules first, then the screens (added later in this file's second half).
import { browser, open, check, finish, run, ls, step, val, shot as rawShot, still, knobBox, playThrough, errors } from './lib6.mjs';
const URL = APP_URL;
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
export { URL, base, shot };
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => {
    const C = window.SmoloCore, bad = [], JUMPS = ['jacks', 'highknees', 'jumpsquat'], table = [];
    const mk = (lv, soft, rung, I, tune) => { const st = Object.assign(C.fresh(), { mode: 'custom', pebbles: rung - 1, intensity: I, placed: true, soft: !!soft }); st.lv = { push: lv[0], legs: lv[1], core: lv[2], cardio: lv[3] }; if (tune) st.tune = tune; return st; };
    let n = 0, maxMin = 0, minMin = 99;
    // every level mix, every rung, three intensities, with and without low impact
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) for (let d = 0; d < 4; d++) for (const soft of [false, true]) for (const I of [.6, 1, 1.6]) for (let rung = 1; rung <= 20; rung++) {
      const st = mk([a, b, c, d], soft, rung, I), p = C.buildPlan(st, rung), tag = [a, b, c, d, soft ? 'soft' : '', I, rung].join('/'); n++;
      if (p.mix) bad.push(tag + ' not the coach plan');
      if (!p.steps.length) bad.push(tag + ' empty');
      p.steps.forEach(x => { if (!x.mv || !C.FIGS[x.mv.fig]) bad.push(tag + ' no figure ' + x.id); if (x.kind !== 'test' && !(x.amt > 0)) bad.push(tag + ' amount ' + x.id); if (soft && JUMPS.indexOf(x.id) > -1) bad.push(tag + ' jump in low impact ' + x.id); });
      if (p.mins !== C.estMinutes(C.WRITTEN[rung - 1], I, st)) bad.push(tag + ' minutes disagree');
      if (!C.WRITTEN[rung - 1].check) { maxMin = Math.max(maxMin, p.mins); minMin = Math.min(minMin, p.mins); }
      const ck = p.steps.find(x => x.kind === 'test');
      if (ck) bad.push(tag + ' a test on the ladder');   // since 0.16.0 the tests are challenges in Stats, not rungs
      if (a + b + c + d === 0 && !soft) { const w = C.WRITTEN[rung - 1].m.map(m => m[0] + ':' + C.dose(m[1], C.MOVES[m[0]].kind, I)).join(); if (p.steps.filter(x => x.kind !== 'test').map(x => x.id + ':' + x.amt).join() !== w) bad.push(tag + ' level 0 is not the rung as written'); }
    }
    // what rung 1 and a push rung look like at each level
    for (const rung of [1, 7, 14, 18]) for (let l = 0; l < 4; l++) for (const I of [1, 1.6]) { const st = mk([l, l, l, l], false, rung, I), p = C.buildPlan(st, rung); table.push('rung ' + rung + ' L' + l + ' I' + I + ' (' + p.mins + ' min): ' + p.steps.map(x => x.mv.name + ' ' + x.amt + (x.kind === 'time' ? 's' : '') + (x.mv.each ? ' each' : '')).join(', ')); }
    table.push('low impact, rung 1 L3: ' + C.buildPlan(mk([3, 3, 3, 3], true, 1, 1), 1).steps.map(x => x.mv.name + ' ' + x.amt).join(', '));
    // mixes at every level
    let mixes = 0;
    for (let l = 0; l < 4; l++) for (const soft of [false, true]) for (const mins of [3, 10, 30]) for (const f of C.FOCI) for (const g of C.GEARS) for (const rung of [1, 9, 19]) {
      const st = mk([l, l, l, l], soft, rung, 1, { mins, focus: f[0], gear: g[0], style: 'strength', seed: 1 }); st.pebbles = rung - 1;
      const p = C.buildPlan(st, rung), tag = ['mix', l, soft, mins, f[0], g[0], rung].join('/'); mixes++;
      if (!p.steps.length) bad.push(tag + ' empty');
      p.steps.forEach(x => { if (!x.mv || !C.FIGS[x.mv.fig]) bad.push(tag + ' no figure ' + x.id); if (soft && (JUMPS.indexOf(x.id) > -1)) bad.push(tag + ' jump in low impact'); });
      if (p.mix && Math.abs(p.mins - mins) > 1) bad.push(tag + ' minutes ' + p.mins);
    }
    const m3 = C.buildPlan(mk([3, 3, 3, 3], false, 1, 1, { mins: 10, focus: 'upper', gear: 'none', style: 'strength', seed: 0 }), 1).steps.map(x => x.id);
    const m0 = C.buildPlan(mk([0, 0, 0, 0], false, 1, 1, { mins: 10, focus: 'upper', gear: 'none', style: 'strength', seed: 0 }), 1).steps.map(x => x.id);
    table.push('10 min upper mix, L3: ' + [...new Set(m3)].join(' ') + ' | L0: ' + [...new Set(m0)].join(' '));
    // bests raise levels, never lower them
    const st = mk([0, 2, 0, 0], false, 1, 1); st.pb = { pushup: 12, wallsit: 50, plank: 125, kneepush: 30 }; const ups = C.raiseFromBests(st);
    const st2 = mk([0, 0, 0, 0], false, 1, 1); st2.pb = { kneepush: 15 }; const ups2 = C.raiseFromBests(st2);
    const st3 = mk([0, 0, 0, 0], false, 1, 1); st3.pb = { pushup: 4, wallsit: 44, plank: 29, kneepush: 14 }; const ups3 = C.raiseFromBests(st3);
    // limb lengths of the new figures
    const want = { neck: [['s', 'hd'], 6.5], torso: [['h', 's'], 17], ua1: [['s', 'e1'], 8.5], fa1: [['e1', 'w1'], 8.4], th1: [['h', 'k1'], 13], sh1: [['k1', 'f1'], 13], th2: [['h', 'k2'], 13], sh2: [['k2', 'f2'], 13], ua2: [['s', 'e2'], 8.5], fa2: [['e2', 'w2'], 8.4] };
    const limb = [];
    ['decline', 'pike', 'jumpsquat', 'bulgarian', 'highknees'].forEach(id => C.FIGS[id].kf.forEach((p, i) => { for (const k in want) { const a = p[want[k][0][0]], b = p[want[k][0][1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (Math.abs(d - want[k][1]) > 1.6) limb.push(id + '#' + i + ' ' + k + ' ' + d.toFixed(1)); } }));
    const norm = C.normalize({ v: 2, lv: { push: 2, legs: 9, core: -1, cardio: 'x' }, soft: 1, based: 1 }), old = C.normalize({ v: 1, placed: true });
    return { n, mixes, bad: bad.slice(0, 12), badN: bad.length, table, minMin, maxMin, ups: [ups.sort().join(), st.lv], ups2: [ups2.join(), st2.lv.push], ups3: ups3.length, limb, norm: [norm.lv, norm.soft, norm.based], later: norm.lvLater, old: [old.lv, old.soft, old.based] };
  });
  console.log(r.table.join('\n'));
  check('levels: ' + r.n + ' coach plans and ' + r.mixes + ' mixes valid at every level, with and without low impact', r.badN === 0, r.bad);
  check('levels: the default workout never runs long (' + r.minMin + ' to ' + r.maxMin + ' min as the coach writes them)', r.maxMin <= 21 && r.minMin >= 2);
  check('bests raise levels: 12 push-ups, 50 s wall sit, 125 s plank', r.ups[0] === 'core,push' && r.ups[1].push === 2 && r.ups[1].legs === 2 && r.ups[1].core === 3, r.ups);
  check('15 knee push-ups open level 1; just under every bar changes nothing', r.ups2[0] === 'push' && r.ups2[1] === 1 && r.ups3 === 0, [r.ups2, r.ups3]);
  check('new figures keep their limb lengths', r.limb.length === 0, r.limb);
  check('saved levels are read safely, old saves start at level 0, and under 10 pebbles the Beginner cap holds them (0.30.2)', JSON.stringify(r.norm) === JSON.stringify([{ push: 1, legs: 1, core: 0, cardio: 0 }, true, true]) && JSON.stringify(r.later) === JSON.stringify({ push: 2, legs: 3 }) && JSON.stringify(r.old) === JSON.stringify([{ push: 0, legs: 0, core: 0, cardio: 0 }, false, false]), [r.norm, r.old]);
  await ctx.close();
}
if (process.argv[2] !== 'more') { check('no page errors', errors.length === 0, errors); finish(); await browser.close(); }
