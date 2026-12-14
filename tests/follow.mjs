import { APP_URL } from './where.mjs';
// Follow-along counting (0.7.0): the app counts reps with a note per rep, each move after the first starts by itself, and a session can be held.
import { browser, open, check, finish, run, ls, shot as rawShot, still, playThrough, errors, tapScreen, noLead } from './lib6.mjs';
noLead();   // 0.30.2: workouts here open on the first move (the start screen is tested in lead.mjs)
const URL = process.argv[2] || APP_URL;
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
// The app keeps a short list of the sounds it has played (count, go, turn, rep, switch, done, reward, tick, stop); a test reads it and empties it.
const audio = async () => {};
const notes = page => page.evaluate(() => { const l = window.SmoloCore.sfxLog(), n = l.slice(); l.length = 0; return n; });
const count = (arr, x) => arr.filter(v => v === x).length;
// Since 0.17.0 a rest shows REST and Skip only, so a test holds a rest the way leaving the app does.
const hold = page => page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
const snap = page => page.evaluate(() => {
  const q = s => document.querySelector('#session ' + s), fig = q('.stage svg'), arm = fig ? fig.querySelector('.live .cj') : null;
  return { name: q('.s-name') ? q('.s-name').textContent : '', n: q('#doseN') ? q('#doseN').textContent : '', u: (() => { const u = q('#doseU') ? q('#doseU').textContent : '', g = q('#doseG'); return g && !g.hidden && g.textContent && u !== 'paused' && u !== 'get set' ? 'of ' + g.textContent.slice(2) + (u ? ', ' + u : '') : u; })(),   // 0.28.0: "1 / 8" is read as "of 8", as before
    g: (() => { const g = q('#doseG'); return g && !g.hidden ? g.textContent : ''; })(),
    acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a + (b.disabled ? '!' : '')).join(','), label: document.querySelector('#sActions .btn') ? document.querySelector('#sActions .btn').textContent : '',
    pace: q('#paceTxt') ? q('#paceTxt').textContent : '', bar: q('#bar') && !q('#bar').hidden ? parseFloat(q('#bar i').style.width) || 0 : -1, top: q('#sCount').textContent,
    paused: document.getElementById('session').classList.contains('paused'), pose: fig ? [...fig.querySelectorAll('.live .mp')].filter((e, i) => [11, 12, 14, 15].includes(i)).map(e => { const d = e.getAttribute('d'); return d.slice(1, d.indexOf('L')).replace(' ', '|'); }).join('|') : '',   // 0.29.1: the near shin, foot, forearm and hand stones
    scroll: q('.s-body').scrollHeight - q('.s-body').clientHeight, stageH: q('.stage') ? q('.stage').offsetHeight : 0 };
});
const until = async (page, pred, slice = 50) => { for (let i = 0; i < 4000; i++) { const s = await snap(page); if (pred(s)) return s; await run(page, slice); } throw new Error('the screen never got there'); };
const near = (a, b, tol) => { const x = a.split('|').map(parseFloat), y = b.split('|').map(parseFloat); return x.every((v, i) => isNaN(v) || Math.abs(v - y[i]) <= tol); };
const start = async (page, n) => { if (n) { await page.locator('#nav button[data-tab="trail"]').click(); await run(page, 60); await page.locator('.trw[data-n="' + n + '"]').click(); await run(page, 200); if (await page.locator('#scrim [data-a="go"],#scrim [data-a="start"]').count()) { await page.locator('#scrim [data-a="go"],#scrim [data-a="start"]').first().click(); await run(page, 200); } } else { await page.locator('#todayBtn').click(); await run(page, 200); } };
// Skip the warm-up and its rest, landing on move 2 the way the app would arrive there (the rest runs out and the move starts itself).
const toMove2 = async page => { await page.locator('#session [data-a="skip"]').click(); await run(page, 600); await run(page, 10100); };   // 0.29.0: jumping jacks' ending (480 ms) comes before the rest

// ---------- the rules ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => { const C = window.SmoloCore; return { f: C.fresh().follow, p: C.fresh().pace, old: C.normalize({ v: 2, placed: true }).follow, off: C.normalize({ follow: false }).follow, lo: C.normalize({ pace: .1 }).pace, hi: C.normalize({ pace: 9 }).pace, mid: C.normalize({ pace: 1.26 }).pace, bad: C.normalize({ pace: 'x' }).pace }; });
  check('a new climber gets counting by the app at the natural pace', r.f === true && r.p === 1, r);
  check('an older save gets it too, and a save that turned it off keeps it off', r.old === true && r.off === false, r);
  check('a saved pace is kept between 0.6 and 1.6, in tenths', r.lo === .6 && r.hi === 1.6 && r.mid === 1.3 && r.bad === 1, r);
  await ctx.close();
}

// ---------- one rung, counted by the app ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: base, setup: audio });
  await start(page);
  let s = await snap(page);
  check('the first move waits for a tap', s.name === 'High-knee march' && s.acts === 'start,music,how,zpause,skip' && s.top === '1/5', s);
  await page.locator('#session [data-a="skip"]').click(); await run(page, 620);   /* 0.29.1: Smolo comes out of the body (520 ms) before the rest */
  s = await snap(page);
  check('a rest offers skip and back as the zones (0.28.0); a tap on the screen holds it', s.top === 'Rest' && s.acts === 'how,backstep,zpause,skiprest', s.acts);
  await run(page, 8700); s = await snap(page);
  check('the rest is still running just before its last second, when Smolo flies into the next body (0.29.1)', s.top === 'Rest', s.top);
  await notes(page);
  await run(page, 1300); s = await snap(page);
  check('when the rest runs out the next move starts itself: get set', s.name === 'Squat' && s.u === 'get set' && s.n === '3' && s.top === '2/5', s);
  check('while it counts: Slower, Faster, Stop here and How, back, pause and skip as the zones, with the pace shown (0.28.0)', s.acts === 'slower,faster,stop,how,backstep,zpause,skip' && s.pace === '2.6 s a rep', s);
  const pose0 = s.pose;
  await run(page, 1500); s = await snap(page);
  check('three beeps to get set, and the figure waits at the start of the move', s.n === '2' && s.pose === pose0 && s.bar === 0, s);
  s = await until(page, x => x.u === 'of 8');   // the count has just begun
  check('then the count starts at rep 1 of 8', s.n === '1' && s.u === 'of 8' && s.bar < 1, s);
  let nt = await notes(page);
  check('the three beeps and the go note were played', count(nt, 'count') === 3 && count(nt, 'go') === 1 && count(nt, 'rep') === 0 && nt.length === 4, nt);
  await run(page, 1300); s = await snap(page);
  check('half way through a rep the figure is away from its start pose', !near(s.pose, pose0, 3) && s.n === '1', s.pose);
  await run(page, 1200); s = await snap(page);
  check('a tenth of a second before the rep ends it still reads 1', s.n === '1', s);
  await run(page, 160); s = await snap(page);
  check('after one rep (2.6 s) the count reads 2 and the figure is back at the start', s.n === '2' && Math.abs(s.bar - 12.5) < 1.5 && near(s.pose, pose0, 1.2), s);
  nt = await notes(page);
  check('one stone for the finished rep, and no sound at its turn (the figure shows the turn)', nt.join() === 'rep', nt);
  await shot(page, 'F01-counting');
  await run(page, 2600 * 5); s = await snap(page);
  check('five reps later it reads 7 / 8, with no words: the goal says it (0.28.0)', s.n === '7' && s.u === 'of 8', s);
  await run(page, 2600); s = await snap(page);
  check('and then 8, the last rep', s.n === '8' && s.top === '2/5', s);
  await run(page, 2400); s = await snap(page);
  check('still the last rep a moment before its end', s.n === '8' && s.top === '2/5', s);
  s = await until(page, x => x.top === 'Rest');
  check('the last rep ends the move by itself and the rest begins', s.top === 'Rest' && /Incline push-up/.test(s.name), s);
  nt = await notes(page);
  check('eight reps: a stone for each of the first seven, and the set for the last; no sound at the turns', count(nt, 'rep') === 6 && count(nt, 'turn') === 0 && count(nt, 'set') === 1 && nt[nt.length - 1] === 'set', nt);
  // pace
  s = await until(page, x => x.u === 'get set');
  check('move 3 starts itself too', s.name === 'Incline push-up' && s.u === 'get set', s);
  await page.locator('#session [data-a="slower"]').click(); await run(page, 30);
  s = await snap(page);
  check('Slower stretches each rep and is saved', s.pace === '2.9 s a rep' && (await ls(page)).pace === 1.1, s.pace);
  s = await until(page, x => x.u === 'of 6');
  check('the count begins after the beeps', s.n === '1' && s.u === 'of 6', s);
  await run(page, 2700); s = await snap(page);
  check('at the slower pace 2.7 s is not yet a rep', s.n === '1', s);
  await run(page, 250); s = await snap(page);
  check('and 2.9 s is', s.n === '2', s);
  for (let i = 0; i < 7; i++) { await page.locator('#session [data-a="faster"]').click({ force: true }); await run(page, 20); }
  s = await snap(page);
  check('Faster stops at its limit', s.pace === '1.6 s a rep' && /faster!/.test(s.acts) && (await ls(page)).pace === .6, s);
  for (let i = 0; i < 12; i++) { await page.locator('#session [data-a="slower"]').click({ force: true }); await run(page, 20); }
  s = await snap(page);
  check('Slower stops at its limit', s.pace === '4.2 s a rep' && /slower!/.test(s.acts) && (await ls(page)).pace === 1.6, s);
  for (let i = 0; i < 6; i++) { await page.locator('#session [data-a="faster"]').click(); await run(page, 20); }
  check('back to the natural pace', (await snap(page)).pace === '2.6 s a rep' && (await ls(page)).pace === 1);
  // pause
  s = await snap(page); const before = s;
  await tapScreen(page); await run(page, 30);
  s = await snap(page);
  check('a tap on the screen holds the move: Count it myself, Back, Skip, and no Resume button', s.paused && s.u === 'paused' && s.acts === 'self,how,backstep,zpause,skip' && s.n === before.n, s);
  const held = s; await shot(page, 'F02-paused');
  await run(page, 45000); s = await snap(page);
  check('nothing moves while it is held, however long', s.n === held.n && s.bar === held.bar && s.pose === held.pose && s.top === '3/5', s);
  await tapScreen(page); await run(page, 30);
  s = await snap(page);
  check('the next tap picks up where it stopped', !s.paused && s.u === 'of 6' && s.n === held.n && s.acts === 'slower,faster,stop,how,backstep,zpause,skip', s);
  // the X sheet holds the session too
  await page.locator('#sQuit').click(); await run(page, 100);
  const h2 = await snap(page);
  await run(page, 20000);
  check('the Leave sheet holds the session behind it', (await snap(page)).bar === h2.bar && h2.paused);
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 400);
  s = await snap(page);
  check('Keep going resumes it', !s.paused && s.acts === 'slower,faster,stop,how,backstep,zpause,skip', s);
  // leaving the app holds it
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await run(page, 30000);
  s = await snap(page);
  check('switching away from the app holds the session', s.paused && s.acts === 'self,how,backstep,zpause,skip', s);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await run(page, 100);
  check('coming back leaves it held until the screen is tapped', (await snap(page)).paused);
  await tapScreen(page); await run(page, 30);
  // finish the rung without another tap
  let taps = 0, end = 'stuck';
  for (let g = 0; g < 400; g++) {
    s = await snap(page).catch(() => null);
    const a = await page.evaluate(() => { for (const a of ['feelsave', 'close', 'done', 'start']) if (document.querySelector('#session [data-a="' + a + '"]')) return a; return ''; });
    if (a === 'feelsave' || a === 'close') { end = a; break; }
    if (a === 'done' || a === 'start') { taps++; await page.locator('#session [data-a="' + a + '"]').click(); }
    await run(page, 1000);
  }
  check('the rest of the rung runs to the last question without a tap', end === 'feelsave' && taps === 0, { end, taps });
  await page.locator('#session [data-a="feelsave"]').click(); await run(page, 1200);
  await run(page, 700);
  check('reward: the pebble has dropped into its slot (0.29.1: Smolo drops and leaves the stone behind)', (await ls(page)).pebbles === 1 && (await page.locator('#rwPile .pb-stone').count()) === 1);   // 0.26.0: the reward shows the pile, not a figure
  await shot(page, 'F03-reward');
  await ctx.close();
}

// ---------- counting it yourself, and back ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: base });
  await start(page); await toMove2(page);
  let s = await snap(page);
  check('move 2 is counting down to its start', s.name === 'Squat' && s.u === 'get set', s);
  await tapScreen(page); await run(page, 30);
  await page.locator('#session [data-a="self"]').click(); await run(page, 60);
  s = await snap(page);
  check('Count it myself: the move shows its full number and a Done button', s.n === '8' && s.u === 'reps' && s.acts === 'done,follow,how,backstep,zpause,skip' && s.label === 'Done' && !s.paused && (await ls(page)).follow === false, s);
  await run(page, 30000);
  check('and it waits for the tap', (await snap(page)).acts === 'done,follow,how,backstep,zpause,skip');
  await page.locator('#session [data-a="done"]').click(); await run(page, 700);   /* 0.29.1: Smolo comes out of the body (520 ms) before the rest */
  s = await snap(page);
  check('a rest in this mode shows the same: Skip and Back', s.top === 'Rest' && s.acts === 'how,backstep,zpause,skiprest', s.acts);
  await run(page, 10200); s = await snap(page);
  check('after the rest the next move waits, with Done', s.name === 'Incline push-up' && s.acts === 'done,follow,how,backstep,zpause,skip' && s.u === 'reps', s);
  await page.locator('#session [data-a="follow"]').click(); await run(page, 60);
  s = await snap(page);
  check('Count for me brings the count back, starting on a tap', s.acts === 'slower,faster,start,self,how,backstep,zpause,skip' && (await ls(page)).follow === true, s);
  await page.locator('#session [data-a="start"]').click(); await run(page, 1000 + 3100);
  s = await snap(page);
  check('Start the count: three beeps, then rep 1', s.n === '1' && s.u === 'of 6', s);
  await page.locator('#session [data-a="skip"]').click(); await run(page, 700);
  check('Skip this move works while it counts', (await snap(page)).top === 'Rest');
  await page.locator('#sQuit').click(); await run(page, 100); await page.locator('#scrim [data-a="leave"]').click(); await run(page, 300);
  check('leaving closes the session', await page.locator('#session').isHidden());
  // the setting on the You tab
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 80);
  const row = page.locator('#you [data-a="follow"]');
  check('You tab: Count my reps is on', /^Count my reps$/.test((await row.textContent()).trim()) && (await row.locator('.sw.on').getAttribute('aria-label')) === 'On');
  await row.click(); await run(page, 60);
  check('tapping it turns it off and saves', (await page.locator('#you [data-a="follow"] .sw').getAttribute('aria-label')) === 'Off' && (await ls(page)).follow === false);
  await page.locator('#you [data-a="follow"]').click(); await run(page, 60);
  check('and on again', (await page.locator('#you [data-a="follow"] .sw.on').count()) === 1 && (await ls(page)).follow === true);
  await ctx.close();
}

// ---------- timed moves, sides, and checks ----------
{
  // since 0.21.0 an Intermediate's amounts are their own working amounts: this climber's are the ones the checks below count out
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { pebbles: 3, capped: true, lv: { push: 2, legs: 2, core: 2, cardio: 2 }, work: { jumpsquat: 12, bulgarian: 5, sgbridge: 6, wallsit: 30 } }), setup: audio });   // capped: past the Beginner cap's check (0.30.2), as after a "Too easy"
  await start(page);
  let s = await snap(page); const n0 = +s.n;
  check('level 2, rung 4 starts with high knees (0.30.2: burpees are gone), on a tap', s.name === 'High knees' && n0 > 5 && s.acts === 'start,music,how,zpause,skip' && s.label === 'Start', s);
  await page.locator('#session [data-a="start"]').click(); await run(page, 1000 + 3100 + 5000);
  s = await snap(page);
  check('a timed move runs with Back and Skip only', s.u === 'seconds left' && s.acts === 'how,backstep,zpause,skip' && s.n === String(n0 - 5), s);
  await tapScreen(page); await run(page, 20000);
  s = await snap(page);
  check('a tap holds a timed move', s.n === String(n0 - 5) && s.paused && s.acts === 'how,backstep,zpause,skip', s);
  await tapScreen(page); await run(page, (n0 - 5) * 1000 + 100 + 600);   /* and Smolo out of the body */
  s = await snap(page);
  check('and it finishes on time after Resume', s.top === 'Rest' && /Jump squat/.test(s.name), s);
  // hold the rest
  await run(page, 4000); await hold(page); await run(page, 30);
  s = await snap(page); const restN = s.n;
  await run(page, 30000); s = await snap(page);
  check('a rest can be held as well', s.top === 'Rest' && s.n === restN && s.acts === 'how,backstep,zpause,skiprest', s);
  await tapScreen(page); await run(page, 6100 + 600);
  s = await snap(page);
  check('and runs out after Resume', s.name === 'Jump squat' && s.u === 'get set', s);
  s = await until(page, x => x.u === 'of 12');
  await run(page, 12 * 2400 - 200); s = await snap(page);
  check('12 jump squats at 2.4 s each: the twelfth is still going just before 28.8 s', s.n === '12' && s.top === '2/9', s);   // Intermediate: the warm-up, then 2 rounds of 4
  s = await until(page, x => x.top === 'Rest');
  check('then the rest', /Bulgarian split squat/.test(s.name), s);
  s = await until(page, x => x.u === 'of 5, left leg');
  check('a move done one leg at a time counts the first side', s.name === 'Bulgarian split squat' && s.n === '1' && s.u === 'of 5, left leg', s);
  await notes(page);
  await run(page, 5 * 3200 - 300); s = await snap(page);
  check('five reps on the first side', s.n === '5' && s.u === 'of 5, left leg', s);
  s = await until(page, x => x.u === 'right leg now');
  check('then it calls the switch and holds the count', s.u === 'right leg now' && s.n === '1' && Math.abs(s.bar - 50) < .5, s);
  const sw = await snap(page);
  await run(page, 3500); s = await snap(page);
  check('the figure waits at the top during the switch', s.u === 'right leg now' && s.bar === sw.bar && s.pose === sw.pose, s);
  await run(page, 600); s = await snap(page);
  check('four seconds later the other side starts at 1', s.u === 'of 5, right leg' && s.n === '1' && s.bar < 53, s);
  await run(page, 5 * 3200 - 400); s = await snap(page);
  check('the fifth rep on the other side', s.n === '5' && s.u === 'of 5, right leg', s);
  s = await until(page, x => x.top === 'Rest');
  check('five more reps and the move is done', /Single-leg glute bridge/.test(s.name), s);
  let nt = await notes(page);
  check('ten reps in all: eight rep stones, the switch after the fifth, a go for the other side, and the set', count(nt, 'rep') === 8 && count(nt, 'switch') === 1 && count(nt, 'go') === 1 && count(nt, 'set') === 1 && count(nt, 'turn') === 0, nt);
  await ctx.close();
}
{
  // a move that switches sides every rep: the figure shows one side, then the other, one rep each
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { pebbles: 3 }) });
  await start(page); await toMove2(page);
  let s = await snap(page);
  check('rung 4: squats first', s.name === 'Squat' && s.u === 'get set', s);
  await page.locator('#session [data-a="skip"]').click(); await run(page, 100);
  s = await until(page, x => x.u === 'of 8');
  check('then reverse lunges, counted 1 of 8', s.name === 'Reverse lunge' && s.n === '1' && s.u === 'of 8' && s.pace === '2.6 s a rep', s);
  const p0 = s.pose;
  await run(page, 1300); const pa = (await snap(page)).pose;
  await run(page, 1350); s = await snap(page);
  await run(page, 1250); const pb = (await snap(page)).pose;
  check('each rep is one side: the second lunge is drawn on the other leg', s.n === '2' && near(s.pose, p0, 1.5) && !near(pa, pb, 2) && !near(pa, p0, 2) && !near(pb, p0, 2), { p0, pa, back: s.pose, pb });
  await ctx.close();
}
{
  // a test, taken from Stats: the warm-up runs, then the test waits for the climber
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { pebbles: 4 }) });
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 80); await page.locator('#stats [data-test="kneepush"]').click(); await run(page, 200);
  await page.locator('#session [data-a="start"]').click(); await run(page, 1000 + 3100 + 30100 + 600);
  let s = await snap(page);
  check('before a check there is a rest', s.top === 'Rest', s);
  await run(page, 10200); s = await snap(page);
  check('the check waits for a tap and cannot be paused', /counted/.test(s.acts) && !/pause/.test(s.acts), s);
  await run(page, 30000);
  check('however long it takes', /counted/.test((await snap(page)).acts));
  await ctx.close();
}

// ---------- it still works with sounds off and with reduced motion ----------
{
  const { page, ctx } = await open(URL, { follow: true, reduced: true, state: Object.assign({}, base, { sound: false }), setup: audio });
  await start(page); await toMove2(page);
  await run(page, 3050 + 8 * 2600 + 200);
  const s = await snap(page);
  check('sounds off, reduced motion: the count still runs and ends the move', s.top === 'Rest' && /Incline push-up/.test(s.name), s);
  check('and no note was played', (await notes(page)).length === 0);
  await ctx.close();
}

// ---------- the screen fits while it counts ----------
for (const vp of [{ width: 393, height: 659 }, { width: 375, height: 548 }, { width: 430, height: 739 }]) {
  const { page, ctx } = await open(URL, { follow: true, viewport: vp, state: Object.assign({}, base, { pebbles: 3, lv: { push: 2, legs: 2, core: 2, cardio: 2 } }) });
  await start(page); await toMove2(page);
  const a = await snap(page);                       // get set
  await run(page, 3050 + 2600); const b = await snap(page);   // counting
  await page.locator('#session [data-a="skip"]').click(); await run(page, 100); await run(page, 10100 + 3050 + 500);
  const c = await snap(page);                       // a long name: Bulgarian split squat
  check(vp.width + 'x' + vp.height + ': nothing scrolls while a move counts, and the figure keeps its room', a.scroll === 0 && b.scroll === 0 && c.scroll === 0 && Math.min(a.stageH, b.stageH, c.stageH) >= 120, [a.scroll, b.scroll, c.scroll, a.stageH, b.stageH, c.stageH]);
  if (vp.width === 393) await shot(page, 'F04-long-name');
  await ctx.close();
}

// ---------- the minutes on the plan stay honest ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: base });
  const rows = [];
  for (const [n, lv] of [[1, 0], [4, 0], [7, 1], [12, 2]]) {
    const r = await page.evaluate(([n, lv]) => { const C = window.SmoloCore, st = C.normalize({ v: 2, placed: true, intensity: 1, pebbles: n - 1, lv: { push: lv, legs: lv, core: lv, cardio: lv } }), pl = C.buildPlan(st, n);
      let secs = (pl.steps.length - 1) * pl.rest; pl.steps.forEach(s => { const fg = C.FIGS[s.mv.fig], rep = fg.ms / (fg.kf.length === 4 ? 2 : 1) / 1000; secs += 3 + (s.kind === 'reps' ? s.amt * rep * (s.mv.each ? 2 : 1) + (s.mv.each ? 4 : 0) : s.kind === 'time' ? s.amt : 40); });
      return { n, lv, shown: pl.mins, real: Math.round(secs / 6) / 10 }; }, [n, lv]);
    rows.push(r);
  }
  console.log('plan minutes shown vs counted: ' + rows.map(r => 'rung ' + r.n + ' L' + r.lv + ' ' + r.shown + ' / ' + r.real).join(', '));
  check('counted by the app, a rung takes about the minutes its plan shows', rows.every(r => Math.abs(r.real - r.shown) <= Math.max(1, r.shown * .3)), rows);
  await ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
