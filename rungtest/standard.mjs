// The exercise standard (0.9.0): the default workout goes round once for Starter and Beginner, twice for Intermediate, three times for Advanced,
// never past about 20 minutes, and the day after two or more rounds on the same muscles is a light day of one round.
import { browser, open, check, finish, run, ls, shot as rawShot, still, errors, val, checkin, gone } from './lib6.mjs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const base = { v: 2, placed: true, based: true, intensity: 1, rung: 0, xp: 0, streak: 0, sessions: 0, seenPlans: true, seenDials: true };
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const snap = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { stats: q('#rstats') ? q('#rstats').textContent : '', top: q('#sCount').textContent, eye: q('.eyebrow') ? q('.eyebrow').textContent : '', name: q('.s-name') ? q('.s-name').textContent : '', n: q('#doseN') ? q('#doseN').textContent : '', cue: q('.cue') ? q('.cue').textContent : '', acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(',') }; });
const tap = async (page, a) => { await page.locator('#session [data-a="' + a + '"]').click(); await run(page, 120); };
const playRound = async page => { for (let g = 0; g < 80; g++) { const s = await snap(page); if (s.top === 'Checkpoint' || /feelsave|close/.test(s.acts)) return s; if (/stophold/.test(s.acts)) await tap(page, 'stophold'); else if (/savecount/.test(s.acts)) { await tap(page, 'plus5'); await tap(page, 'savecount'); } else if (/counted/.test(s.acts)) await tap(page, 'counted'); else if (/maxdone/.test(s.acts)) { await run(page, 9000); await tap(page, 'maxdone'); } else if (/\bdone\b/.test(s.acts)) await tap(page, 'done'); else if (/start/.test(s.acts)) { await tap(page, 'start'); await run(page, 3200 + (parseInt(s.n, 10) || 30) * 1000 + 300); } else if (/skiprest/.test(s.acts)) await tap(page, 'skiprest'); else await run(page, 300); } throw new Error('round never ended'); };
const today = page => page.evaluate(() => ({ sum: document.getElementById('tSum').textContent, note: document.getElementById('tNote').textContent, title: document.getElementById('todayTitle').textContent }));
const movesSheet = async page => { await page.locator('#mixBtn').click(); await run(page, 80); const r = await page.evaluate(() => ({ sum: document.getElementById('mSum').textContent, rows: [...document.querySelectorAll('#tList li')].map(li => li.textContent.trim()).join(' | ') })); await page.mouse.click(8, 8); await run(page, 80); return r; };

// ---------- the rules ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => {
    const C = window.RungCore, bad = [], T = 1000, lvs = n => ({ push: n, legs: n, core: n, cardio: n });
    const mk = (rung, lv, I, more) => C.normalize(Object.assign({ v: 2, placed: true, intensity: I, rung: rung - 1, lv: typeof lv === 'number' ? lvs(lv) : lv }, more || {}));
    const secs = p => { let s = (p.steps.length - 1) * 10 + (p.rounds - 1) * 20; p.steps.forEach(x => { s += C.stepSeconds(x); }); return s; };
    let n = 0, capped = 0, maxMin = 0; const seen = { 1: 0, 2: 0, 3: 0 };
    for (let rung = 1; rung <= 20; rung++) for (const lv of [0, 1, 2, 3]) for (const I of C.LEVELS) for (const soft of [false, true]) {
      const st = mk(rung, lv, I, { soft }), p = C.buildPlan(st, rung, true, T), tag = 'r' + rung + ' L' + lv + ' I' + I + (soft ? ' soft' : ''), R = C.RUNGS[rung - 1];
      n++;
      if (p.kind !== 'coach') { bad.push(tag + ' kind ' + p.kind); continue; }
      if (R.check) { if (p.rounds !== 1 || p.steps.length !== 2 || p.steps[1].kind !== 'test' || p.light) bad.push(tag + ' check changed'); continue; }
      // since 0.21.0, from Intermediate up a bodyweight strength move is done at the person's working amount, not the written one
      const once = R.m.map(m => { const v = C.variantOf(m[0], st); return [v[0], C.effortAmt(v[0], st, I) || C.dose(m[1] * v[1], C.MOVES[v[0]].kind, I)]; });
      const want = [1, 1, 2, 3][lv];
      if (p.rounds !== want) { if (want === 3 && p.rounds === 2) capped++; else bad.push(tag + ' rounds ' + p.rounds); }
      seen[p.rounds]++;
      if (p.rounds === 1) { if (p.warm !== 0 || p.per !== 5 || p.steps.some(x => x.round != null) || p.steps.map(x => [x.id, x.amt]).join() !== once.join()) bad.push(tag + ' single pass is not the rung as written'); }
      else {
        if (p.warm !== 1 || p.per !== 4 || p.steps.length !== 1 + p.rounds * 4) bad.push(tag + ' shape ' + p.warm + '+' + p.rounds + 'x' + p.per + ' in ' + p.steps.length);
        if (p.steps[0].round !== 0 || [p.steps[0].id, p.steps[0].amt].join() !== once[0].join()) bad.push(tag + ' warm-up');
        for (let k = 1; k <= p.rounds; k++) { const part = p.steps.slice(1 + (k - 1) * 4, 1 + k * 4); if (part.some(x => x.round !== k) || part.map(x => [x.id, x.amt]).join() !== once.slice(1).join()) bad.push(tag + ' round ' + k + ' is not the written moves at the written amounts'); }
        if (p.rounds === 3 && secs(p) > 1200) bad.push(tag + ' three rounds past 20 minutes');
        if (p.rounds === 2 && want === 3) { const three = secs(p) + (secs(p) - C.stepSeconds(p.steps[0]) - 10) / 2 + 20; if (three <= 1200) bad.push(tag + ' cut to two rounds though three would fit: ' + three); }
      }
      if (p.mins !== Math.max(2, Math.round(secs(p) / 60))) bad.push(tag + ' minutes ' + p.mins + ' for ' + secs(p) + ' s');
      if (p.mins !== C.estMinutes(R, I, st, T)) bad.push(tag + ' estimate differs from the plan');
      maxMin = Math.max(maxMin, p.mins);
    }
    // mixed levels: the overall level is the rounded average of push, legs and core
    const mixed = [[{ push: 3, legs: 1, core: 1, cardio: 0 }, 2], [{ push: 3, legs: 3, core: 2, cardio: 0 }, 3], [{ push: 1, legs: 1, core: 2, cardio: 3 }, 1], [{ push: 2, legs: 1, core: 2, cardio: 0 }, 2]].map(x => C.buildPlan(mk(1, x[0], 1), 1, true, T).rounds === x[1]);
    // light days
    const light = (rung, lv, hard, t) => { const p = C.buildPlan(mk(rung, lv, 1, { hard }), rung, true, t); return [p.rounds, !!p.light, p.want].join(); };
    const ld = {
      sameDay: light(11, 2, { d: T, f: 'legs' }, T), nextDay: light(11, 2, { d: T, f: 'legs' }, T + 1), twoDays: light(11, 2, { d: T, f: 'legs' }, T + 2), before: light(11, 2, { d: T, f: 'legs' }, T - 1),
      otherMuscles: light(6, 2, { d: T, f: 'legs' }, T + 1), afterFull: light(6, 2, { d: T, f: 'full' }, T + 1), fullAfterLegs: light(1, 2, { d: T, f: 'legs' }, T + 1), glutes: light(11, 2, { d: T, f: 'glutes' }, T + 1), abs: light(16, 3, { d: T, f: 'abs' }, T + 1), coreAfterUpper: light(16, 2, { d: T, f: 'chest' }, T + 1),
      beginner: light(11, 1, { d: T, f: 'legs' }, T + 1), check: light(15, 3, { d: T, f: 'legs' }, T + 1), advanced: light(11, 3, { d: T, f: 'legs' }, T + 1)
    };
    // the time dial: its rest notch follows the coach, and a time of the climber's own overrides a light day
    const R11 = C.RUNGS[10], st2 = mk(11, 2, 1), stL = mk(11, 2, 1, { hard: { d: T, f: 'legs' } });
    const rest = [C.restMins(R11, 1, st2, T + 1), C.restMins(R11, 1, stL, T + 1)];
    const own = C.buildPlan(mk(11, 2, 1, { hard: { d: T, f: 'legs' }, tune: { mins: 15 } }), 11, true, T + 1);
    const cap = [C.buildPlan(mk(14, 3, 1.6), 14, true, T).rounds, C.buildPlan(mk(1, 3, 1), 1, true, T).rounds, C.buildPlan(mk(14, 3, 1), 14, true, T).rounds];
    const norm = [C.normalize({ hard: { d: 1000.7, f: 'legs' } }).hard, C.normalize({ hard: { d: 'x', f: 'legs' } }).hard, C.normalize({ hard: { d: 5, f: 'nope' } }).hard, C.normalize({ hard: 3 }).hard, C.fresh().hard];
    return { n, bad: bad.slice(0, 10), badN: bad.length, capped, seen, maxMin, mixed, ld, rest, own: [own.kind, own.rounds > 1, !!own.light], cap, norm };
  });
  check('rules: ' + r.n + ' default workouts: one round for Starter and Beginner, two for Intermediate, three for Advanced; the rung as written up to Beginner, its moves at the person’s working amounts from Intermediate up', r.badN === 0, r.bad);
  check('rules: rounds seen 1/2/3 = ' + [r.seen[1], r.seen[2], r.seen[3]].join('/') + '; ' + r.capped + ' Advanced workouts cut to two rounds to stay inside 20 minutes; longest ' + r.maxMin + ' min', r.capped > 0 && r.seen[3] > r.capped && r.maxMin <= 21, r);
  check('rules: the overall level is the rounded average of push, legs and core', r.mixed.every(Boolean), r.mixed);
  check('rules: legs the same day or the day after a hard legs day is one round; two days on it is back to two', r.ld.sameDay === '1,true,2' && r.ld.nextDay === '1,true,2' && r.ld.twoDays === '2,false,2' && r.ld.before === '2,false,2', r.ld);
  check('rules: other muscles are not held back, full-body days count for everything, and custom focuses map to their area', r.ld.otherMuscles === '2,false,2' && r.ld.afterFull === '1,true,2' && r.ld.fullAfterLegs === '1,true,2' && r.ld.glutes === '1,true,2' && r.ld.abs === '1,true,3' && r.ld.coreAfterUpper === '2,false,2', r.ld);
  check('rules: one-round levels have no light days; Advanced drops from three to one, on a bonus rung too', r.ld.beginner === '1,false,1' && r.ld.check === '1,true,3' && r.ld.advanced === '1,true,3', r.ld);
  check('rules: the time dial rests on the coach’s minutes (' + r.rest.join(' and ') + ' on a light day), and a time of your own overrides a light day', r.rest[0] > r.rest[1] && r.own.join() === 'rounds,true,false', [r.rest, r.own]);
  check('rules: an ordinary Advanced day is three rounds, and a workout is cut to two only when three would run past 20 minutes (' + r.capped + ' are)', r.cap[1] === 3 && r.cap[2] === 3 && r.capped > 0, [r.cap, r.capped]);
  check('rules: the last hard day is kept only when it is a day and a known focus', JSON.stringify(r.norm) === JSON.stringify([{ d: 1000, f: 'legs' }, null, null, null, null]), r.norm);
  await ctx.close();
}

// ---------- Intermediate: two rounds, then a light day, then two again ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { rung: 10, lv: L(2) }) });
  let t = await today(page);
  check('Intermediate, rung 11: the plan line says 2 rounds of 4 moves', /^2 rounds of 4 moves, \d+ min$/.test(t.sum) && t.note === 'Smolo’s pick for Intermediate. Turn Time to change it.', t);
  const dial = await val(page, 'time'), mins = +t.sum.match(/(\d+) min/)[1];
  check('the time dial rests on those minutes', parseInt(dial, 10) === mins, dial);
  let m = await movesSheet(page);
  check('the move list: warm-up once, then "2 rounds of" the four moves, and why', /^2 rounds of 4 moves, \d+ min\. A 30-second checkpoint follows each round\.$/.test(m.sum) && /once/.test(m.rows) && /2 rounds of/.test(m.rows) && m.rows.split(' | ').length === 6, m);
  await shot(page, 'S01-intermediate-today');
  await page.locator('#nav [data-tab="ladder"]').click(); await run(page, 80);
  const row = await page.locator('.trw.now .s').textContent();
  check('the ladder row gives the same minutes', row === 'Legs, ' + mins + ' min', row);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 80);
  await page.locator('#todayBtn').click(); await run(page, 200);
  let s = await snap(page);
  check('the workout opens on the warm-up, 9 steps in all', s.eye === 'Warm-up' && s.top === '1/9', s);
  s = await playRound(page);
  check('round 1 ends at a checkpoint', s.top === 'Checkpoint' && /Round 1 done/.test(s.eye + s.name + s.cue + (await page.locator('#sBody').textContent())), s);
  await tap(page, 'skiprest'); s = await snap(page);
  check('round 2 starts on the same first move', /^Round 2 of 2, move 1 of 4$/.test(s.eye), s);
  s = await playRound(page);
  await tap(page, 'feelsave'); s = await snap(page);
  let st = await ls(page);
  const dn = await page.evaluate(() => window.RungCore.dayNum(window.RungCore.ymd(new Date())));
  check('both rounds done: the reward says so and the day is marked hard for legs', /min2 rounds$/.test(s.stats) && st.hard && st.hard.d === dn && st.hard.f === 'legs' && st.rung === 11, { stats: s.stats, hard: st.hard, dn });
  await tap(page, 'close'); await run(page, 200);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 80);
  t = await today(page);
  check('the next legs rung the same day is a light day: one round', /^5 moves, about \d+ min$/.test(t.sum) && t.note === 'Light day: one round, to recover from earlier today.', t);
  m = await movesSheet(page);
  check('the move list says it is a light day', /A light day: one round instead of 2\.$/.test(m.sum) && !/rounds of/.test(m.rows), m);
  await shot(page, 'S02-light-day');
  await ctx.close();
  // the next day
  const d1 = await open(URL, { state: st, time: '2026-12-08T07:30:00' });
  t = await today(d1.page);
  check('the day after: still a light day, "to recover from yesterday"', /^5 moves, about \d+ min$/.test(t.sum) && t.note === 'Light day: one round, to recover from yesterday.', t);
  await d1.page.locator('#todayBtn').click(); await run(d1.page, 200);
  s = await snap(d1.page);
  check('a light day is the plain single pass', s.eye === 'Move 1 of 5' && s.top === '1/5', s);
  s = await playRound(d1.page); await tap(d1.page, 'feelsave');
  const st1 = await ls(d1.page);
  check('a light day does not count as a hard one', st1.hard.d === dn && st1.rung === 12, st1.hard);
  await d1.ctx.close();
  // two days on
  const d2 = await open(URL, { state: st1, time: '2026-12-09T07:30:00' });
  t = await today(d2.page);
  check('two days after the hard day: back to 2 rounds', /^2 rounds of 4 moves, \d+ min$/.test(t.sum) && /^Smolo’s pick for Intermediate/.test(t.note), t);
  // stop after one round: not a hard day
  await d2.page.locator('#todayBtn').click(); await run(d2.page, 200);
  s = await playRound(d2.page);
  await tap(d2.page, 'finish'); s = await snap(d2.page);
  if (/feelsave/.test(s.acts)) await tap(d2.page, 'feelsave');
  const st2 = await ls(d2.page); s = await snap(d2.page);
  check('"Finish here" after one of two rounds logs the rung and leaves the day easy', st2.rung === 13 && st2.hard.d === dn && /min1 of 2 rounds$/.test(s.stats), { hard: st2.hard, stats: s.stats, rung: st2.rung });
  await d2.ctx.close();
}

// ---------- Starter and Advanced ----------
{
  const a = await open(URL, { state: Object.assign({}, base, { rung: 0 }) });
  let t = await today(a.page);
  check('Starter: one pass, as before', /^5 moves, about \d+ min$/.test(t.sum) && t.note === 'Smolo’s pick. Turn Time up to add rounds.', t);
  await a.page.locator('#todayBtn').click(); await run(a.page, 200);
  let s = await snap(a.page);
  check('Starter: five moves, no rounds', s.eye === 'Move 1 of 5' && s.top === '1/5', s);
  await playRound(a.page); await tap(a.page, 'feelsave');
  const st = await ls(a.page);
  check('Starter: a single pass is never a hard day', st.hard == null && st.rung === 1, st.hard);
  await a.ctx.close();
  const b = await open(URL, { state: Object.assign({}, base, { rung: 2, lv: L(3) }) });
  t = await today(b.page);
  check('Advanced, rung 3: 3 rounds of 4 moves', /^3 rounds of 4 moves, \d+ min$/.test(t.sum) && t.note === 'Smolo’s pick for Advanced. Turn Time to change it.', t);
  await shot(b.page, 'S03-advanced-today');
  await b.ctx.close();
  const c = await open(URL, { state: Object.assign({}, base, { rung: 2, lv: L(3) }), viewport: { width: 320, height: 568 } });
  t = await today(c.page);
  const fit = await c.page.evaluate(() => { const e = document.getElementById('tSum'), b = document.getElementById('mixBtn'); return [e.getBoundingClientRect().height, Math.round(e.getBoundingClientRect().right), Math.round(b.getBoundingClientRect().left)]; });
  check('320 wide: the plan line stays on one line', /^3 × 4 moves, \d+ min$/.test(t.sum) && fit[0] < 30, [t.sum, fit]);
  await c.ctx.close();
}

// ---------- the check-in says what a level means ----------
if (!gone('standard: the check-in says what a level means', 'the first open is the promise and one question since 0.26.0; v26.mjs checks it')) {
{
  const { page, ctx } = await open(URL, {});
  await run(page, 300);
  if (await page.locator('#scrim [data-a="agree"], #scrim [data-a="ok"]').count()) { await page.locator('#scrim [data-a="agree"], #scrim [data-a="ok"]').first().click(); await run(page, 100); }
  await checkin(page, [2, 2, 2, 2, 0], false);
  const txt = await page.locator('#scrim .sheet').textContent();
  check('check-in: the result says where you are and offers tests on the spot', /Here’s where you are right now/.test(txt) && /Test it/.test(txt), txt.slice(0, 260));
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 40); await page.locator('#scrim [data-a="later"]').click(); await run(page, 100);
  const t = await today(page);
  check('and Today follows at once', /^2 rounds of 4 moves, \d+ min$/.test(t.sum), t);
  await ctx.close();
  const b = await open(URL, {});
  await run(b.page, 300);
  await checkin(b.page, [0, 1, 0, 1, 0], false);
  const txt2 = await b.page.locator('#scrim .sheet').textContent();
  check('check-in: a Starter result does not mention rounds', !/rounds/.test(txt2) && /where you are right now/.test(txt2), txt2.slice(0, 200));
  await b.ctx.close();
}

}
// ---------- the post to copy tells the truth about minutes ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { rung: 2, streak: 2, best: 2, lastDone: '2026-12-06', sessions: 2, minutes: 15.4, lv: L(2), joined: 1 }) });
  await page.locator('#todayBtn').click(); await run(page, 200);
  await playRound(page); await tap(page, 'skiprest'); await playRound(page); await tap(page, 'feelsave');
  // the clipboard is refused here, so the app shows the text to copy by hand
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('refused')) }, configurable: true }); });
  await page.locator('#session [data-a="share"]').click(); await run(page, 200);
  const txt = await page.evaluate(() => { const ta = document.querySelector('#copybox'); return ta ? ta.value : ''; }), st = await ls(page), per = Math.round(st.minutes / st.sessions);
  check('day 3: the post gives this climber’s own average (' + per + ' minutes over ' + st.sessions + ' workouts), not "four minutes"', st.streak === 3 && txt === '3-day streak on Rung. About ' + per + ' minutes a day.' && per >= 5, { txt, minutes: st.minutes, sessions: st.sessions });
  await ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
