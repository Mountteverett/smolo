// 0.30.2 (build order 8, item 5): the right zone skips every kind of move, at every point: before Start, in the count-in, while counting,
// on a hold, on one side of a one-side move, on the last move. Everett: "you should be able to skip ... moves can't skip".
import { APP_URL } from './where.mjs';
import { browser, open, run, check, errors, finish } from './lib6.mjs';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, lv: L(1) };
const S = page => page.evaluate(() => { const s = window.SmoloCore.session(); return s ? { i: s.i, phase: s.phase, sub: s.sub, side: s.side || null, n: s.steps.length, id: (s.steps[s.i] || {}).id } : null; });
const zone = async (page, which) => { let b = await page.locator('#sZones').boundingBox(); for (let k = 0; k < 10 && !b; k++) { await run(page, 300); b = await page.locator('#sZones').boundingBox(); }
  const x = which === 'back' ? .1 : (which === 'skip' ? .9 : .5); await page.mouse.click(b.x + b.width * x, b.y + b.height * .45); };
const until = async (page, f, max = 60) => { for (let k = 0; k < max; k++) { const s = await S(page); if (s && f(s)) return s; await run(page, 200); } return S(page); };
// a workout of the given moves (built from the session's own step so every field is real); the scenario's move is second
async function session(moves) {
  const o = await open(APP_URL, { follow: true, dials: false, state: base }); const page = o.page;
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 800)
  await until(page, s => s.phase === 'move');
  await page.evaluate(ms => { const s = window.SmoloCore.session(), M = window.SmoloCore.MOVES, b = s.steps.find(x => !x.part);
    const mk = ([id, amt]) => Object.assign({}, b, { id, mv: M[id], amt, kind: M[id].kind, sides: !!M[id].sides, part: undefined, round: undefined, chain: undefined, max: undefined, done: false });
    s.steps.splice(1, s.steps.length - 1, ...ms.map(mk)); }, moves);
  return o;
}
const skipTo = async (page, phase) => { await zone(page, 'skip'); await run(page, 900); const s = await S(page); if (process.env.DBG) console.log('skip ->', JSON.stringify(s)); return s; };
const intoNext = async page => { await page.locator('#session [data-a="skiprest"]').click(); await run(page, 1200); return until(page, s => s.phase === 'move' && s.sub !== 'into'); };
try {
  // 1. the first move, before anything starts
  { const { ctx, page } = await session([['squat', 8], ['plank', 20]]);
    const s0 = await S(page), s1 = await skipTo(page);
    check('skip on the first move, before it starts: on to the rest before move 2', s0.i === 0 && s1.i === 1 && s1.phase === 'rest', [s0, s1]);
    await ctx.close(); }
  // 2. a counted move: in its count-in, and while counting
  for (const when of ['ready', 'run']) {
    const { ctx, page } = await session([['squat', 12], ['plank', 20]]);
    await skipTo(page); await intoNext(page);
    const s0 = await until(page, s => s.sub === when), s1 = await skipTo(page);
    check('skip a counted move ' + (when === 'ready' ? 'in its count-in' : 'while it counts') + ': on to the rest', s0.sub === when && s1.i === 2 && s1.phase === 'rest', [s0, s1]);
    await ctx.close(); }
  // 3. a hold, while it runs
  { const { ctx, page } = await session([['plank', 30], ['squat', 8]]);
    await skipTo(page); await intoNext(page);
    const s0 = await until(page, s => s.sub === 'run'), s1 = await skipTo(page);
    check('skip a hold while it runs: on to the rest', s0.sub === 'run' && s1.i === 2 && s1.phase === 'rest', [s0, s1]);
    await ctx.close(); }
  // 4. a one-side move, on its first side
  { const { ctx, page } = await session([['sgbridge', 8], ['squat', 8]]);
    await skipTo(page); await intoNext(page);
    const s0 = await until(page, s => s.sub === 'run'), s1 = await skipTo(page);
    check('skip a one-side move on its first side: the whole move goes, on to the rest', s0.id === 'sgbridge' && s1.i === 2 && s1.phase === 'rest', [s0, s1]);
    await ctx.close(); }
  // 5. the last move ends the workout
  { const { ctx, page } = await session([['squat', 8]]);
    await skipTo(page); await intoNext(page);
    const s0 = await until(page, s => s.sub === 'run'), s1 = await skipTo(page);
    const shown = await page.evaluate(() => ({ session: !document.getElementById('session').hidden, toast: (document.getElementById('toast') || {}).textContent || '' }));
    check('skip the last move with nothing done: the workout ends and says it did not count (half the moves count)', s0.i === 1 && !s1 && !shown.session && /didn’t count/.test(shown.toast), [s0, s1, shown]);
    await ctx.close(); }
  // 6. skip from the rest's own zone goes into the next move at once
  { const { ctx, page } = await session([['squat', 8], ['plank', 20]]);
    await skipTo(page); const s0 = await S(page); await zone(page, 'skip'); await run(page, 1400); const s1 = await S(page);
    check('the right zone in a rest skips the rest: the next move comes', s0.phase === 'rest' && s1.phase === 'move' && s1.i === 1, [s0, s1]);
    await ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the skip suite ran to the end', false, e.message.slice(0, 400)); }
finish();
await browser.close();
