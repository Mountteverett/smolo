import { APP_URL } from './where.mjs';
// Checks for the time dial fix: the dial rests on the coach's notch and reads the workout's real minutes.
import { browser, open, check, finish, run, ls, step, val, shot, still, errors } from './lib6.mjs';
const URL = APP_URL;
const num = page => page.locator('.dial[data-dial="time"] .k-num').textContent();
const sum = page => page.locator('#tSum').textContent();
const note = page => page.locator('#tNote').textContent();
const base = { placed: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };

// ---- rules ----
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { v: 2, tune: { mins: 0, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
  const r = await page.evaluate(() => {
    const C = window.SmoloCore, bad = [], seq = [];
    const near = e => C.TIMES.find(t => t >= e) || C.TIMES[C.TIMES.length - 1];   // 0.27.0: the rest notch is the shortest length that holds the pick
    let n = 0, coachN = 0, mixN = 0;
    for (let rung = 1; rung <= C.WRITTEN.length; rung++) for (const I of C.LEVELS) {
      const R = C.WRITTEN[rung - 1], est = C.estMinutes(R, I), rest = C.restMins(R, I);
      if (rest !== near(est)) bad.push(['rest', rung, I, est, rest]);
      const shown = [];
      for (const mins of [0].concat(C.TIMES)) {
        const st = Object.assign(C.fresh(), { mode: 'custom', pebbles: rung - 1, intensity: I, placed: true, floorShort: true }); st.tune = { mins, focus: 'auto', gear: 'none', style: 'strength', seed: 0 };
        const p = C.buildPlan(st, rung); n++;
        const coach = mins === 0 || mins === est;   // 0.27.0: a length chosen is the pick only when the pick takes that long
        if (R.check) { if (p.mix || p.mins !== est) bad.push(['check', rung, I, mins]); continue; }
        if (coach) { coachN++; if (p.mix || p.mins !== est) bad.push(['coach', rung, I, mins, p.mix, p.mins, est]); }
        else { mixN++; if (p.kind !== 'rounds' || p.mix || p.mins !== mins) bad.push(['own time', rung, I, mins, p.kind, p.mins]); }   // 0.8.0: the rung's own moves in rounds, landing on the notch
        if (p.tune.mins !== mins) bad.push(['raw setting kept', rung, I, mins, p.tune.mins]);
        if (mins) shown.push(p.mins);
      }
      // what the six notches read, in order: always climbing
      if (!R.check) { for (let k = 1; k < shown.length; k++) if (shown[k] <= shown[k - 1]) { bad.push(['order', rung, I, shown.join(' ')]); break; } if (rung === 1 || rung === 12) seq.push(rung + '@' + I + ': ' + shown.join(' ')); }
      // another dial turned while time is at rest: the mix is built to the rest notch
      if (!R.check) { const st = Object.assign(C.fresh(), { mode: 'custom', pebbles: rung - 1, intensity: I, placed: true }); st.tune = { mins: 0, focus: 'legs', gear: 'none', style: 'strength', seed: 0 }; const p = C.buildPlan(st, rung); if (!p.mix || p.mins !== rest) bad.push(['rest mix', rung, I, p.mins, rest]); }
    }
    const N = C.normalize, mig = [N({ v: 1, tune: { mins: 5 } }).tune.mins, N({ tune: { mins: 5 } }).tune.mins, N({ v: 1, tune: { mins: 10 } }).tune.mins, N({ v: 1, tune: { mins: 3 } }).tune.mins, N({ v: 2, tune: { mins: 5 } }).tune.mins, N({ v: 2, tune: { mins: 0 } }).tune.mins, N({ v: 2, tune: { mins: 7 } }).tune.mins, N({ v: 2 }).tune.mins, N(null).tune.mins, C.fresh().tune.mins, C.fresh().v, N({ v: 1, tune: { mins: 5 } }).v];
    return { n, coachN, mixN, bad: bad.slice(0, 12), badN: bad.length, seq, mig };
  });
  check('rules: every rung and level, coach at rest, own time otherwise (' + r.n + ' plans, ' + r.coachN + ' coach, ' + r.mixN + ' mixes)', r.badN === 0, r.bad);
  check('rules: old saves keep their meaning (5 was the coach, other times were set)', r.mig.join() === '0,0,10,3,5,0,0,0,0,0,2,2', r.mig);
  console.log(r.seq.join('\n'));
  await ctx.close();
}

// ---- a new climber on rung 1 ----
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base) });   // a save from before the fix, no tune at all
  check('fresh: the dial and the plan agree', await val(page, 'time') === '3 min' && await num(page) === '3' && await sum(page) === '5 moves, about 3 min' && /Smolo’s (pick|moves)/.test(await note(page)), [await val(page, 'time'), await sum(page), await note(page)]);
  await still(page); await shot(page, 'tf-01-fresh');
  await step(page, 'time', -1); await run(page, 60);
  check('fresh: already at the lowest notch, minus is the end stop', ((await ls(page)).tune || { mins: 0 }).mins === 0 && await val(page, 'time') === '3 min' && await page.locator('.dial[data-dial="time"] .knob').getAttribute('aria-valuenow') === '1');
  await step(page, 'time', 1); await run(page, 60);
  check('one notch up is 5 minutes, your own mix', (await ls(page)).tune.mins === 5 && await val(page, 'time') === '5 min' && /, 5 min$/.test(await sum(page)) && /Smolo’s moves/i.test(await note(page)), [(await ls(page)).tune.mins, await val(page, 'time'), await sum(page)]);
  await step(page, 'time', 1); await run(page, 60);
  check('then 10', (await ls(page)).tune.mins === 10 && await val(page, 'time') === '10 min' && /rounds of \d moves, 10 min$/.test(await sum(page)));
  await step(page, 'time', -1, 2); await run(page, 60);
  check('back on the rest notch it follows the coach again', (await ls(page)).tune.mins === 0 && await val(page, 'time') === '3 min' && await sum(page) === '5 moves, about 3 min' && /Smolo’s (pick|moves)/.test(await note(page)), [(await ls(page)).tune.mins, await val(page, 'time'), await sum(page)]);
  // intensity moves the coach's time, and the time dial follows without being touched
  await step(page, 'intensity', 1, 3); await run(page, 60);
  check('intensity up: the time dial reads the longer workout', await val(page, 'intensity') === '8 of 11' && await val(page, 'time') === '4 min' && /about 4 min/.test(await sum(page)) && (await ls(page)).tune.mins === 0, [await val(page, 'intensity'), await val(page, 'time'), await sum(page)]);
  await still(page); await shot(page, 'tf-02-level8');
  await step(page, 'intensity', -1, 7); await run(page, 60);
  check('intensity down: and the shorter one', await val(page, 'intensity') === '1 of 11' && await val(page, 'time') === '2 min' && /about 2 min/.test(await sum(page)), [await val(page, 'intensity'), await val(page, 'time'), await sum(page)]);
  await step(page, 'intensity', 1, 4); await run(page, 60);
  // a Plus dial turned while time rests: built to the rest notch, and the dial says so
  await page.locator('.tile[data-open="focus"]').click(); await run(page, 80);
  await page.locator('.tap[data-for="focus"][data-set="2"]').click(); await run(page, 80);
  const focusTxt = await page.locator('.tile[data-open="focus"] .tile-v').textContent();
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 400);
  check('another dial turned, time at rest: a 3 minute mix and the dial reads 3', (await ls(page)).tune.mins === 0 && await val(page, 'time') === '3 min' && /about 3 min/.test(await sum(page)) && /own mix/i.test(await note(page)), [focusTxt, await val(page, 'time'), await sum(page), await note(page)]);
  await page.locator('#mixReset').click(); await run(page, 80);
  check('Use Smolo’s pick puts time back at rest', (await ls(page)).tune.mins === 0 && (await ls(page)).tune.focus === 'auto' && await val(page, 'time') === '3 min' && /Smolo’s (pick|moves)/.test(await note(page)));
  check('saved in the new format', (await ls(page)).v === 2);
  await ctx.close();
}

// ---- saves from before the fix ----
{
  const a = await open(URL, { state: Object.assign({}, base, { v: 1, tune: { mins: 5, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
  check('old save at the old rest (5): still Smolo’s pick, now reading 3', await val(a.page, 'time') === '3 min' && await sum(a.page) === '5 moves, about 3 min' && /Smolo’s (pick|moves)/.test(await note(a.page)), [await val(a.page, 'time'), await sum(a.page)]);
  await a.ctx.close();
  const b = await open(URL, { state: Object.assign({}, base, { v: 1, tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
  check('old save with a set time (10): kept', await val(b.page, 'time') === '10 min' && /, 10 min$/.test(await sum(b.page)) && /Smolo’s moves/i.test(await note(b.page)));
  await b.ctx.close();
  const c = await open(URL, { state: Object.assign({}, base, { v: 1, tune: { mins: 3, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
  check('old save with 3 set on a rung that rests on 3: Smolo’s pick, "as you are" (0.31.0: a march and three standing moves)', await val(c.page, 'time') === '3 min' && await sum(c.page) === '4 moves, about 3 min' && /Smolo’s (pick|moves)/.test(await note(c.page)), [await val(c.page, 'time'), await sum(c.page), await note(c.page)]);
  await c.ctx.close();
}

// ---- a later rung, a high level, a check ----
{
  const a = await open(URL, { state: Object.assign({}, base, { v: 2, pebbles: 11 }) });   // rung 12: about 4 min as written
  check('rung 12: rests on the 5 notch (the shortest that holds it) and reads 4', await val(a.page, 'time') === '4 min' && /about 4 min/.test(await sum(a.page)) && /Smolo’s (pick|moves)/.test(await note(a.page)), [await val(a.page, 'time'), await sum(a.page)]);
  await step(a.page, 'time', 1); await run(a.page, 60);
  check('rung 12: one up is 10', await val(a.page, 'time') === '10 min' && /(, |about )10 min$/.test(await sum(a.page)) && (await ls(a.page)).tune.mins === 10, [await val(a.page, 'time'), await sum(a.page), (await ls(a.page)).tune.mins]);
  await a.ctx.close();
  const b = await open(URL, { state: Object.assign({}, base, { v: 2, pebbles: 13, intensity: 1.4 }) });   // rung 14 at level 9: about 6 min as written
  const before = [await val(b.page, 'time'), await sum(b.page), await b.page.locator('.dial[data-dial="time"] .knob').getAttribute('aria-valuenow')];
  check('rung 14, level 9: rests on the 10 notch and reads 6', before[0] === '6 min' && /about 6 min/.test(before[1]) && before[2] === '3', before);
  await step(b.page, 'time', -1); await run(b.page, 60);
  check('rung 14, level 9: one down is a 5 minute mix', await val(b.page, 'time') === '5 min' && /about 5 min/.test(await sum(b.page)) && (await ls(b.page)).tune.mins === 5);
  await step(b.page, 'time', 1, 2); await run(b.page, 60);
  check('rung 14, level 9: past the rest notch is 15', await val(b.page, 'time') === '15 min' && /(, |about )15 min$/.test(await sum(b.page)));
  await step(b.page, 'time', -1); await run(b.page, 60);
  check('rung 14, level 9: and the rest notch is the coach again', (await ls(b.page)).tune.mins === 0 && await val(b.page, 'time') === '6 min' && /Smolo’s (pick|moves)/.test(await note(b.page)));
  await still(b.page); await shot(b.page, 'tf-03-rung14');
  await b.ctx.close();
  const c = await open(URL, { state: Object.assign({}, base, { v: 2, pebbles: 4 }) });   // rung 5: a check
  { const tv = await val(c.page, 'time'), sm = await sum(c.page); check('rung 5, a bonus pebbles: the dial reads the coach’s time like any other rung', parseInt(tv, 10) === parseInt((sm.match(/(\d+) min/) || [])[1], 10) && !/test/i.test(sm), [tv, sm]); }
  await c.ctx.close();
  const d = await open(URL, { state: Object.assign({}, base, { v: 2, pebbles: 20, sessions: 20 }) });   // top of the ladder
  check('top of the ladder: the dials still read true', /min$/.test(await val(d.page, 'time')) && /about \d+ min/.test(await sum(d.page)) && (await val(d.page, 'time')).replace(' min', '') === (await sum(d.page)).match(/about (\d+) min/)[1], [await val(d.page, 'time'), await sum(d.page)]);
  await d.ctx.close();
}

// ---- the Trail lists the stack's workouts with the same numbers ----
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { v: 2 }) });
  await page.locator('#nav [data-tab="trail"]').click(); await run(page, 200);
  const rows = await page.locator('#trailList .trw').evaluateAll(b => b.map(x => [+x.dataset.n, (x.querySelector('.s') || {}).textContent || '']));
  const want = await page.evaluate(() => { const C = window.SmoloCore; return C.WRITTEN.map(r => ', ' + C.estMinutes(r, 1) + ' min'); });
  const ok = rows.length === 10 && rows.some(r => r[1]) && rows.every(r => !r[1] || r[1].indexOf(want[r[0] - 1]) > -1);   // a dropped pebble shows no minutes
  check('Trail: each workout still to do shows Smolo’s minutes while time is at rest', ok, rows.slice(0, 4));
  await ctx.close();
}
check('no page errors', errors.length === 0, errors);
finish();
await browser.close();
