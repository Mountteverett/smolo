import { APP_URL } from './where.mjs';
// 0.30.2, the safety changes (build order 8.13): the Beginner cap for pebbles 1 to 10, the limits question, burpees out, four barbell lifts out
// and two gated, low impact without jumping jacks, weighted sets stopped at 10 reps, removed moves kept in Stats, "Front legs and calves" gone,
// and the old Claude link's one screen.
import fs from 'node:fs';
import path from 'node:path';
import { browser, open, check, finish, run, ls, step, val, playThrough, errors, toQuestions, noLead, checkin } from './lib6.mjs';
noLead();
const URL = APP_URL;
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
const kind = page => page.locator('#scrim').getAttribute('data-kind');

// ---------- the rules, over every level, setting and workout ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => {
    const C = window.SmoloCore, out = { gone: [], jumps: [], heavy: [], early: [], n: 0 };
    const GONE = Object.keys(C.GONE), JUMPS = ['jacks', 'highknees', 'jumpsquat'], LIFTS = { bbrdl: 'dbrdl', bbbridge: 'bridge' };
    const mk = (l, soft, peb, I, tune, extra) => { const st = Object.assign(C.fresh(), { mode: tune ? 'custom' : 'program', pebbles: peb, intensity: I, placed: true, based: true, soft }, extra || {}); st.lv = { push: l, legs: l, core: l, cardio: l }; if (tune) st.tune = tune; return st; };
    const look = (p, tag, st) => {
      out.n++;
      p.steps.forEach((x, i) => {
        if (GONE.indexOf(x.id) > -1) out.gone.push(tag + ' ' + x.id);
        if (st.soft && JUMPS.indexOf(x.id) > -1) out.jumps.push(tag + ' ' + x.id);
        if (x.kind === 'reps' && C.loaded(x.id) && x.amt > C.LOAD_REPS) out.heavy.push(tag + ' ' + x.id + ' ' + x.amt);
        const easier = LIFTS[x.id]; if (easier && !(st.totals[easier] && st.totals[easier][2] > 0)) out.early.push(tag + ' ' + x.id);
      });
    };
    // the program at every level, with and without low impact, at three intensities, with long warm-ups too
    for (let l = 0; l < 4; l++) for (const soft of [false, true]) for (const I of [.6, 1, 1.6]) for (const warm of [30, 300]) for (let n = 1; n <= 30; n++) {
      const st = mk(l, soft, Math.max(10, n - 1), I, null, { prep: { warm, cool: 0 } }); look(C.buildPlan(st, n), ['pick', l, soft, I, warm, n].join('/'), st);
    }
    // every mix: each part of the body, each kind of equipment, every length, both styles, the dial at its ends
    for (let l = 0; l < 4; l++) for (const soft of [false, true]) for (const I of [.6, 1.6]) for (const mins of [3, 5, 10, 20, 30]) for (const f of C.FOCI) for (const g of C.GEARS) for (const done of [false, true]) {
      const st = mk(l, soft, 30, I, { mins, focus: f[0], gear: g[0], style: 'strength', seed: 3 }, { prep: { warm: 60, cool: 0 } });
      if (done) st.totals = { dbrdl: [10, 0, 1], bridge: [12, 0, 1] };
      look(C.buildPlan(st, 31), ['mix', l, soft, I, mins, f[0], g[0], done].join('/'), st);
    }
    // the two barbell lifts that stay come once their easier versions are done
    const seen = {};
    for (let seed = 0; seed < 40; seed++) for (const f of ['legs', 'glutes', 'back', 'full']) for (const g of ['bb', 'gym']) {
      const st = mk(2, false, 30, 1, { mins: 30, focus: f, gear: g, style: 'strength', seed }); st.totals = { dbrdl: [10, 0, 1], bridge: [12, 0, 1] };
      C.buildPlan(st, 31).steps.forEach(x => { seen[x.id] = 1; });
    }
    out.lifts = !!(seen.bbrdl && seen.bbbridge);
    out.removed = GONE.filter(id => C.MOVES[id] || C.FIGS[id] || C.MIX[id]);
    out.jacksLow = ['jacks', 'march'].map(id => C.variantOf(id, Object.assign(C.fresh(), { soft: true, lv: { push: 0, legs: 0, core: 0, cardio: 1 } }))[0]).join();
    out.names = { bbrdl: C.MOVES.bbrdl.name };
    // every weighted move says how heavy, first
    out.noLoadLine = Object.keys(C.MIX).filter(id => C.loaded(id) && ['latraise', 'dbbug'].indexOf(id) < 0 && !/^Pick (a weight|weights) you could lift about 12 times/.test(C.MOVES[id].cue));
    out.routines = 'ROUTINES' in C || 'routinePlan' in C;
    return out;
  });
  check('burpees and the four barbell lifts are gone from the moves, the figures and the mix', r.removed.length === 0, r.removed);
  check('no workout at any level or setting contains a removed move (' + r.n + ' workouts)', r.gone.length === 0, r.gone.slice(0, 6));
  check('low impact: no workout at any level contains a jump, jumping jacks included', r.jumps.length === 0 && r.jacksLow === 'march,march', [r.jumps.slice(0, 6), r.jacksLow]);
  check('a weighted set never asks for more than 10 reps', r.heavy.length === 0, r.heavy.slice(0, 6));
  check('Barbell Romanian deadlift and barbell glute bridge never come before the dumbbell RDL and the plain glute bridge, and do come after', r.early.length === 0 && r.lifts && r.names.bbrdl === 'Barbell Romanian deadlift', [r.early.slice(0, 6), r.lifts]);
  check('every weighted move opens How with the load line', r.noLoadLine.length === 0, r.noLoadLine);
  check('the leg workout is gone from the code', !r.routines);
  await ctx.close();
}

// ---------- the Beginner cap ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => {
    const C = window.SmoloCore;
    const old = C.normalize({ v: 2, placed: true, based: true, pebbles: 3, lv: { push: 0, legs: 2, core: 3, cardio: 1 } });
    const ten = C.normalize(Object.assign({}, old, { pebbles: 10 }));
    const kept = C.normalize({ v: 2, placed: true, based: true, pebbles: 3, capped: true, lv: { push: 0, legs: 2, core: 0, cardio: 0 } });
    const past = C.normalize({ v: 2, placed: true, based: true, pebbles: 12, lv: { push: 0, legs: 2, core: 0, cardio: 0 } });
    const check = C.normalize(Object.assign({}, old, { pb: { pushup: 12 } })); C.raiseFromBests(check);
    return { old: [old.lv, old.lvLater], ten: [ten.lv, ten.lvLater], kept: kept.lv.legs, past: [past.lv.legs, past.lvLater], check: check.lv.push };
  });
  check('a save under 10 pebbles from before the cap is held at Beginner, its own levels waiting', JSON.stringify(r.old) === JSON.stringify([{ push: 0, legs: 1, core: 1, cardio: 1 }, { legs: 2, core: 3 }]), r.old);
  check('once the tenth pebble has dropped, the person\'s own levels apply', JSON.stringify(r.ten) === JSON.stringify([{ push: 0, legs: 2, core: 3, cardio: 1 }, null]), r.ten);
  check('the cap is set once: a level raised during the first 10 stays raised, and a save past 10 is left alone', r.kept === 2 && r.past[0] === 2 && r.past[1] === null, [r.kept, r.past]);
  check('a check still raises a level under the cap', r.check === 2, r.check);
  await ctx.close();
}
// "A few times a week" and "25 to 49" squats: workouts 1 to 10 hold no jump squats, Bulgarian split squats or high knees for the march
{
  const { page, ctx } = await open(URL);
  await checkin(page, [0, 2, 0, 2, 1, 0]); await run(page, 200);
  const s = await ls(page);
  const r = await page.evaluate(st => {
    const C = window.SmoloCore, bad = [], hard = ['jumpsquat', 'bulgarian', 'bulgslow'];
    for (let n = 1; n <= 10; n++) {
      const x = C.normalize(Object.assign({}, st, { pebbles: n - 1 })), p = C.buildPlan(x, n), w = C.WRITTEN[n - 1].m.map(m => m[0]);
      p.steps.forEach((y, i) => { if (hard.indexOf(y.id) > -1) bad.push(n + ' ' + y.id); });
      p.steps.filter(y => !y.part).forEach((y, i) => { if (w[i] === 'march' && y.id === 'highknees') bad.push(n + ' high knees for the march'); });
    }
    const eleven = C.normalize(Object.assign({}, st, { pebbles: 10 }));
    return { bad, eleven: eleven.lv, w11: C.buildPlan(eleven, 11).steps.map(y => y.id) };
  }, s);
  check('the check-in\'s levels wait: legs and cardio are held at Beginner', s.lv.legs === 1 && s.lv.cardio === 1 && s.lvLater && s.lvLater.legs === 2 && s.lvLater.cardio === 2 && s.limits === false, [s.lv, s.lvLater]);
  check('workouts 1 to 10 have no jump squats, Bulgarian split squats or high knees in place of the march', r.bad.length === 0, r.bad);
  check('from pebble 11 the check-in\'s levels apply', r.eleven.legs === 2 && r.eleven.cardio === 2 && r.w11.indexOf('jumpsquat') > -1, [r.eleven, r.w11]);
  // the levels page says so, where the levels are shown
  await page.locator('#lvChip').click(); await run(page, 400);
  await page.locator('#scrim [data-a="again"]').click(); await run(page, 500);
  for (const a of [0, 2, 0, 2, 1, 0]) { await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await run(page, 60); }
  const sub = await page.locator('#scrim .ci-top .sub').first().textContent();
  check('the result says the first 10 start at Beginner, then these levels', sub === 'Your first 10 workouts start at Beginner. Then these levels.', sub);
  await page.locator('#scrim [data-a="go"]').click(); await run(page, 300);
  const s2 = await ls(page);
  check('and taking it again keeps the cap', s2.lv.legs === 1 && s2.lvLater.legs === 2, [s2.lv, s2.lvLater]);
  await ctx.close();
}
// the tenth pebble lifts the cap
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { pebbles: 9, sessions: 9, capped: true, lv: { push: 1, legs: 1, core: 1, cardio: 1 }, lvLater: { legs: 3 } }) });
  await page.locator('#todayBtn').click(); await run(page, 250);
  const end = await playThrough(page);
  if (end === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 900); }
  const s = await ls(page);
  check('after the tenth workout, the waiting level applies', s.pebbles === 10 && s.lv.legs === 3 && s.lvLater === null, [s.pebbles, s.lv, s.lvLater]);
  await ctx.close();
}

// ---------- the limits question ----------
{
  const { page, ctx } = await open(URL);
  await toQuestions(page);
  if (await page.locator('#scrim [data-goal]').count()) { await page.locator('#scrim [data-goal="back"]').click(); await run(page, 40); await page.locator('#scrim [data-a="next"]').click(); await run(page, 700); }
  for (const a of [3, 3, 3, 3]) { await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await run(page, 700); }
  const q = await page.evaluate(() => ({ h: document.querySelector('#scrim .ci-top h2').textContent, sub: document.querySelector('#scrim .ci-top .sub').textContent, opts: [...document.querySelectorAll('#scrim .opt')].map(b => b.textContent).join('|'), nocap: document.querySelectorAll('#scrim .opt.ph-no-capture').length }));
  check('the limits question comes right before the jumping one, with its line and Yes / No', q.h === 'Any limits from a doctor, a PT or a pregnancy?' && q.sub === 'A yes turns on low impact and keeps you at the easiest level. Your answer stays on your phone.' && q.opts === 'Yes|No', q);
  check('its answers are never autocaptured', q.nocap === 2, q.nocap);
  await page.locator('#scrim .opt[data-v="0"]').click(); await run(page, 700);
  const after = await page.evaluate(() => document.querySelector('#scrim') && !document.querySelector('#scrim').hidden ? (document.querySelector('#scrim .ci-top h2') || {}).textContent || '' : '');
  const s = await ls(page);
  check('a yes skips the jumping question, turns on low impact and keeps every area at Starter', after !== 'Is jumping OK for you?' && s.limits === true && s.soft === true && JSON.stringify(s.lv) === JSON.stringify({ push: 0, legs: 0, core: 0, cardio: 0 }) && s.lvLater === null, [after, s.limits, s.soft, s.lv, s.lvLater]);
  const r = await page.evaluate(st => { const C = window.SmoloCore, x = C.normalize(Object.assign({}, st, { pb: { pushup: 30, plank: 200, wallsit: 200 } })); return C.raiseFromBests(x).length; }, s);
  check('and the checks do not raise it', r === 0, r);
  await ctx.close();
}
{
  // "Too easy" at the top of the dial does not raise a level while the limits answer is yes; the person can still change it
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { intensity: 1.6, limits: true, soft: true, capped: true }) });
  await page.locator('#todayBtn').click(); await run(page, 200);
  const end = await playThrough(page);
  await step(page, 'feel', -1, 2); await run(page, 40);
  const said = await val(page, 'feel');
  await page.locator('#session [data-a="feelsave"]').click(); await run(page, 900);
  const s = await ls(page);
  check('with limits, "Too easy" leaves every area at Starter', end === 'feelsave' && said === 'Too easy' && JSON.stringify(s.lv) === JSON.stringify({ push: 0, legs: 0, core: 0, cardio: 0 }), [end, said, s.lv]);
  await page.locator('#session [data-a="close"]').click(); await run(page, 400);
  await page.locator('#lvChip').click(); await run(page, 400);
  await page.locator('#scrim .lvrow[data-area="push"] [data-d="1"]').click(); await run(page, 100);
  check('and the person can raise a level by hand', (await ls(page)).lv.push === 1);
  await ctx.close();
}

// ---------- the first workout runs before the check-in: low impact ----------
{
  const { page, ctx } = await open(URL);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 450);
  await page.locator('#scrim [data-begin="again"]').click(); await run(page, 900);
  const r = await page.evaluate(() => { const C = window.SmoloCore, st = C.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1'))); return { soft: st.soft, ids: C.buildPlan(st, 1).steps.map(x => x.id) }; });
  check('the first workout is low impact, with no jumps', r.soft && !r.ids.some(id => ['jacks', 'highknees', 'jumpsquat'].indexOf(id) > -1), r);
  await ctx.close();
}

// ---------- a person's own record of a removed move stays in Stats ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { pebbles: 12, sessions: 12, totals: { burpee: [0, 180, 6], deadlift: [48, 0, 6], squat: [120, 0, 10] }, favs: { quads: 2 } }) });
  const s = await ls(page), norm = await page.evaluate(() => window.SmoloCore.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1'))));
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 300);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#stats .rows li span')].map(x => x.firstChild.textContent));
  check('burpee and deadlift totals still show in Stats, by their names', rows.includes('Burpees') && rows.includes('Deadlift') && norm.totals.burpee[2] === 6, rows);
  check('the count of finishes of the removed leg workout is kept as the person\'s data', norm.favs.quads === 2, norm.favs);
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 300);
  const you = await page.locator('#you').textContent();
  check('"Front legs and calves" cannot be reached: no Favorites on You, no card', !/Favorites|Front legs and calves|Caroline/.test(you));
  await ctx.close();
}
{
  const src = fs.readFileSync(new globalThis.URL('../app/src/index.html', import.meta.url), 'utf8');
  check('no line anywhere in the app names "Front legs and calves" or its maker', !/Front legs and calves|Girvan|EPIC III/.test(src));
}

// ---------- the old Claude link's one screen ----------
{
  const file = path.join(path.dirname(new globalThis.URL(import.meta.url).pathname), '../app/dist-moved/index.html');
  const html = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await ctx.newPage();
  const sent = []; page.on('request', q => { if (!/^data:|^file:/.test(q.url())) sent.push(q.url()); });
  await page.setContent(html); await page.waitForTimeout(1200);
  const r = await page.evaluate(() => { const a = document.querySelector('a.go'), b = a && a.getBoundingClientRect(); return { h: document.querySelector('h1').textContent, a: a && a.textContent, href: a && a.href, links: document.querySelectorAll('a,button').length, scripts: document.scripts.length, smolo: !!document.querySelector('svg.smolo'), inView: b && b.bottom <= innerHeight && b.height >= 44 }; });
  check('the old link\'s screen: Smolo, "Smolo moved.", one button to the new address, nothing else', r.h === 'Smolo moved.' && r.a === 'Open Smolo' && r.href === 'https://mountteverett.github.io/smolo/' && r.links === 1 && r.smolo && r.inView, r);
  check('and no script and nothing fetched: no analytics', r.scripts === 0 && sent.length === 0, sent);
  await ctx.close();
}

check('no page errors', errors.length === 0, errors);
finish();
await browser.close();
