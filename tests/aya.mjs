import { APP_URL } from './where.mjs';
// 0.31.0: "as you are" (claude/smolo-031-plan.md section 1). Every 3-minute workout and the 5-minute comeback is a march, then three standing,
// wall or chair moves, with the person's levels picking each move's version; held to 3:00 (or 5:00) on the clock within 10 seconds.
import { browser, open, run, still, playThrough, ls, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 2, sessions: 2, seenDials: true, goal: 'strong', lv: L(1) };
// the plan's list: moves that keep the body off the floor and never jump
const STANDING = ['march', 'squat', 'lunge', 'slunge', 'hinge', 'calfr', 'wallsit', 'incline', 'closeinc', 'bulgarian', 'sitstand', 'wallplank', 'xcrunch', 'wallangel'];
const DAYS = ['Legs', 'Push', 'Core', 'Hips and core', 'Pull', 'Full body'];
try {
  const { ctx, page } = await open(URL, { kept: true, state: base });
  const m = await page.evaluate(([DAYS]) => {
    const C = window.SmoloCore, all = [];
    const mk = (f, lv, mins, I, o) => { const st = C.normalize(Object.assign({ v: 2, placed: true, capped: true, lv: { push: lv, legs: lv, core: lv, cardio: lv }, intensity: I }, o || {}));   // capped: past the Beginner cap's check (0.30.2)
      if (mins === 5) C.setForce(5); try { return C.ayaPlan(st, { mins, focus: 'auto', gear: 'none', style: 'strength', seed: 0 }, { f, m: [] }); } finally { C.setForce(0); } };
    for (const f of DAYS) for (const lv of [0, 1, 2, 3]) for (const mins of [3, 5]) for (const I of [.6, 1, 1.6]) {
      const p = mk(f, lv, mins, I);
      all.push({ f, lv, mins, I, secs: p.secs, named: p.mins, ids: p.steps.map(x => x.id), amts: p.steps.map(x => x.amt), max: p.steps.some(x => x.max), alt: p.steps.filter(x => x.mv.alt).map(x => x.amt), rounds: p.rounds });
    }
    const easy = mk('Push', 1, 3, 1), harder = mk('Push', 1, 3, 1.1);
    const work = p => p.steps.slice(1).reduce((a, x) => a + (x.kind === 'reps' ? x.amt * 2 : x.amt), 0);
    const legs = [0, 1, 2, 3].map(l => mk('Legs', l, 3, 1).steps[1].id), push = [0, 1, 2, 3].map(l => mk('Push', l, 3, 1).steps[1].id), core3 = mk('Core', 3, 3, 1).steps.map(x => x.id);
    // the program: day 1 is 3 minutes, so it is "as you are"; with the switch on it is the day as written
    const prog = s => C.buildPlan(C.normalize(Object.assign({ v: 2, placed: true, lv: { push: 1, legs: 1, core: 1, cardio: 1 }, pebbles: 0 }, s)), 1);
    const on = prog({}), off = prog({ floorShort: true });
    // longer days keep the program as written
    const long = C.buildPlan(C.normalize({ v: 2, placed: true, lv: { push: 1, legs: 1, core: 1, cardio: 1 }, mode: 'custom', tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }), 3);
    return { all, rest: [easy.rest, harder.rest], work: [work(easy), work(harder)], legs, push, core3, on: { aya: !!on.aya, ids: on.steps.map(x => x.id), mins: on.mins }, off: { aya: !!off.aya, ids: off.steps.map(x => x.id) }, long: { aya: !!long.aya, mins: long.mins } };
  }, [DAYS]);
  const bad3 = m.all.filter(r => r.mins === 3 && !(r.secs >= 162 && r.secs <= 172 && r.named === 3)), bad5 = m.all.filter(r => r.mins === 5 && !(r.secs >= 280 && r.secs <= 290 && r.named === 5));
  check('every 3-minute template, at every level and intensity, runs 2:42 to 2:52 on the model (the count runs a few seconds past it; promise.mjs times the real clock) and says 3 min (' + m.all.filter(r => r.mins === 3).length + ' workouts)', bad3.length === 0, bad3.slice(0, 4));
  check('every 5-minute comeback runs 4:40 to 4:50 on the model and says 5 min, two rounds of the same three moves', bad5.length === 0 && m.all.filter(r => r.mins === 5).every(r => r.rounds === 2 && r.ids.slice(1, 4).join() === r.ids.slice(4).join()), bad5.slice(0, 4));
  const off = m.all.filter(r => r.ids.some(id => STANDING.indexOf(id) < 0));
  check('no move in any of them is on the floor or jumps: a march, then three standing, wall or chair moves', off.length === 0 && m.all.every(r => r.ids[0] === 'march' && r.ids.length === 1 + 3 * r.rounds), off.slice(0, 3));
  check('no all-out sets, and a move that switches sides each rep has an even count', m.all.every(r => !r.max && r.alt.every(a => a % 2 === 0)), m.all.filter(r => r.max || r.alt.some(a => a % 2)).slice(0, 3));
  check('the four new moves all show up', ['sitstand', 'wallplank', 'xcrunch', 'wallangel'].every(id => m.all.some(r => r.ids.indexOf(id) > -1)));
  check('levels pick the version: Legs level 0 to 3 is sit-to-stand, squat, reverse lunge, Bulgarian split squat; Push is incline, incline, close-grip, close-grip; Core level 3 puts the cross crunch first',
    m.legs.join() === 'sitstand,squat,lunge,bulgarian' && m.push.join() === 'incline,incline,closeinc,closeinc' && m.core3.slice(1, 3).join() === 'xcrunch,wallplank', { legs: m.legs, push: m.push, core3: m.core3 });
  check('"A bit easy" (the dial up one step) shortens the rests and gives the moves more work', m.rest[1] < m.rest[0] && m.work[1] > m.work[0], { rest: m.rest, work: m.work });
  check('the program\'s first workout is "as you are"; with "Floor and jump moves in 3-min workouts" on it is the day as written', m.on.aya && m.on.mins === 3 && !m.off.aya && m.off.ids.indexOf('plank') > -1, { on: m.on, off: m.off });
  check('a 10-minute day keeps the program as written', !m.long.aya && m.long.mins === 10, m.long);
  await ctx.close();

  // ---------- the switch, in the level sheet ----------
  { const { ctx, page } = await open(URL, { kept: true, dials: false, state: base });
    await run(page, 500); await page.locator('#nav [data-tab="you"]').click(); await run(page, 400);
    await page.locator('#you [data-a="levels"]').click(); await run(page, 600); await still(page, 300);
    const sw = page.locator('#scrim [data-a="floorshort"]');
    const before = await sw.innerText(); await sw.click(); await run(page, 300);
    const st = await ls(page), label = await page.locator('#scrim [data-a="floorshort"] .sw').getAttribute('aria-label');
    check('the level sheet has the switch, off by default; a tap turns it on and saves it', /Floor and jump moves in 3-min workouts/.test(before) && st.floorShort === true && label === 'On', { before, label, on: st.floorShort });
    await ctx.close(); }

  // ---------- the comeback workout, in the app ----------
  { const { ctx, page } = await open(URL, { kept: true, program: true, dials: false, state: Object.assign({}, base, { pebbles: 8, sessions: 8, days: 7, streak: 6, best: 6, saves: 0, lastDone: '2026-12-04', did: { '2026-12-04': 1 } }) });
    await run(page, 600); await still(page, 500);
    if (await page.evaluate(() => document.getElementById('scrim').hidden)) { await page.locator('#nav [data-tab="you"]').click(); await run(page, 400); await page.locator('#you [data-a="repair"]').click(); await run(page, 700); await still(page, 400); }
    await page.locator('#scrim [data-a="fix"]').click(); await run(page, 700);
    const s = await page.evaluate(() => { const S = window.SmoloCore.session(); return { ids: S.steps.map(x => x.id), mins: S.plan.mins, aya: !!S.plan.aya }; });
    check('the comeback opens as you are: 5 minutes of standing, wall and chair moves', s.aya && s.mins === 5 && s.ids.every(id => STANDING.indexOf(id) > -1), s);
    await ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the as-you-are suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
