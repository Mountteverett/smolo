// The promise is the product (build order 5.1, 0.26.1; its line since 0.28.1: "You're 3 minutes from your first pebble."). A workout runs no longer than the length it
// names, plus ten seconds; a three-minute workout runs three minutes at most. Checked on the model of the clock for every workout, length and
// level, and on the clock itself for a first open.
import { APP_URL } from './where.mjs';
import { browser, open, run, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;

// ---------- every workout, every length, every level, on the model ----------
{ const { ctx, page } = await open(URL, { follow: true }); await run(page, 300);
  const r = await page.evaluate(() => {
    const C = window.SmoloCore, over = [], three = [], n = { pick: 0, own: 0 };
    const L = k => ({ push: k, legs: k, core: k, cardio: k });
    for (let rung = 1; rung <= C.WRITTEN.length + 10; rung++) for (let lv = 0; lv <= 3; lv++) for (const mins of [0].concat(C.TIMES)) for (const style of ['strength', 'stretch']) {
      if (style === 'stretch' && !mins) continue;
      const st = C.normalize({ pebbles: rung - 1, placed: true, based: true, lv: L(lv), prep: { warm: 30, cool: 30 } });
      st.tune = { mins, focus: 'auto', gear: 'none', style, seed: 0 };
      const p = C.buildPlan(st, rung), secs = C.runSecs(p, st);
      n[p.kind === 'pick' ? 'pick' : 'own']++;
      if (secs > p.mins * 60 + 10) over.push([rung, lv, mins, style, p.kind, p.mins, secs]);
      if (p.mins === 3 && secs > 180) three.push([rung, lv, mins, style, secs]);
    }
    return { over: over.slice(0, 8), nOver: over.length, three, n };
  });
  check('every workout at every length and level runs no longer than it names, plus 10 s (' + r.n.pick + ' picks, ' + r.n.own + ' set by the dial)', r.nOver === 0, r);
  check('a workout that names 3 min runs 180 s at most', r.three.length === 0, r.three);
  const first = await page.evaluate(() => { const C = window.SmoloCore, st = C.fresh(), p = C.buildPlan(st, 1); return { mins: p.mins, secs: C.runSecs(p, st) }; });
  check('the program\'s first workout names 3 min and fits in 175 s on the model', first.mins === 3 && first.secs <= 175, first);
  // 0.27.1: a program day for someone new is held to three minutes when its moves as written fit, and the hold never drops a move or a round
  const week = await page.evaluate(() => { const C = window.SmoloCore, bad = [];
    for (let n = 1; n <= C.WRITTEN.length; n++) { const st = C.normalize({ pebbles: n - 1, placed: true, based: true, prep: { warm: 30, cool: 30 } }), p = C.buildPlan(st, n), w = C.WRITTEN[n - 1];
      const moves = p.steps.filter(x => !x.part && x.kind !== 'test').length;
      if ((n <= 7 && !w.check && (p.mins !== 3 || C.runSecs(p, st) > 180)) || (n <= 3 && C.runSecs(p, st) > 172) || C.runSecs(p, st) > p.mins * 60 + 10) bad.push([n, 'len', p.mins, C.runSecs(p, st)]);
      if (n <= 7 && !w.check && !(p.aya && moves === 4)) bad.push([n, 'moves', moves, !!p.aya]); }   // 0.31.0: a 3-minute day is "as you are": a march and three standing moves
    return bad; });
  // 0.30.0 (claude/smolo-setup-and-plan.md section 2): Smolo picks the length, 3 min for workouts 1 to 7; a day longer as written is held to 3 min
  check('for someone new, program days 1 to 7 name 3 min and run 180 s or less (1 to 3 in 172 s), each a march and three standing moves (0.31.0), and no day runs past what it names', week.length === 0, week);
  await ctx.close(); }

// ---------- a first open, on the clock: new to this, and starting again ----------
for (const begin of ['fresh', 'again']) {
  const { ctx, page } = await open(URL, { follow: true }); await run(page, 600);
  const promise = await page.evaluate(() => document.getElementById('scrim').innerText);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 450);
  await page.locator('#scrim [data-begin="' + begin + '"]').click(); await run(page, 700);   // 0.28.1: the workout opens once Smolo has hopped onto the answer
  const said = [];
  const t0 = await page.evaluate(() => Date.now());
  let end = '', lesson = 0;
  for (let g = 0; g < 4000 && !end; g++) {
    const st = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return 'closed';
      for (const a of ['feelsave', 'close']) if (q('[data-a="' + a + '"]')) return a;
      for (const a of ['start', 'done', 'maxdone', 'counted', 'stophold']) if (q('[data-a="' + a + '"]')) return a; return 'run'; });
    said.push(...(await page.evaluate(() => { const t = document.getElementById('session').innerText;   // 0.30.2: the start screen says "3 minutes, right where you are."
      return (t.match(/\b\d+ min\b/g) || []).concat((t.match(/\b\d+ minutes?\b/g) || []).map(w => parseInt(w) + ' min')); })));
    if (['feelsave', 'close', 'closed'].includes(st)) { end = st; break; }
    if (st !== 'run') await page.locator('#session [data-a="' + st + '"]').click();
    const t1 = await page.evaluate(() => Date.now()); await run(page, 100);
    if (await page.evaluate(() => { const S = window.SmoloCore.session(); return !!S && S.sub === 'hint'; })) lesson += (await page.evaluate(() => Date.now())) - t1;   // the tap-zone lesson, first workout only
  }
  const secs = (await page.evaluate(() => Date.now()) - t0) / 1000;
  const who = begin === 'fresh' ? 'new to this' : 'starting again';
  check('a first open (' + who + '): the promise says "3 minutes, then your first pebble drops." and the button "Start 3 min"', /3 minutes, then your first pebble drops\./.test(promise) && /Start 3 min/.test(promise), promise);
  check('its first workout runs 180 s or less on the clock, from the tap on Start to the reward, not counting the one-time tap-zone lesson (' + who + ')', end === 'feelsave' && secs - lesson / 1000 <= 180 && lesson < 6000, { end, secs, lesson });
  check('and nothing in it says any length but 3 min (' + who + ')', said.length > 0 && said.every(x => x === '3 min'), [...new Set(said)]);
  // 0.27.1: the reward names the next workout's real length, and a program day with no length picked is held to three minutes when it fits
  await page.locator('#session [data-a="feelsave"]').click(); await run(page, 1500);
  const next = await page.evaluate(() => { const C = window.SmoloCore, st = C.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1'))), p = C.buildPlan(st, st.pebbles + 1, C.dayNum(C.ymd(new Date())) + 1);
    return { line: (document.getElementById('session').innerText.match(/Next:[^\n]*/) || [''])[0], mins: p.mins, secs: C.runSecs(p, st) }; });
  // 0.30.0: the first reward names no next workout (only the questions); the next one is 3 min for everyone, and runs no longer on the model
  check('the first reward names no next workout, and the next workout is 3 min and runs 180 s or less on the model (' + who + ')',
    next.line === '' && next.mins === 3 && next.secs <= 180, next);
  await ctx.close(); }

// ---------- 0.27.1: a first open paints the opening, then the first card; Today never shows in between ----------
// Real time, not the page clock: every animation frame for 3.6 s records how much the opening and the card cover. A frame where neither covers the
// screen shows Today. In Claude the first card waits up to 2.5 s for saved progress, so that is checked with a host that never answers.
for (const host of [false, true]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true });
  if (host) await ctx.addInitScript(() => { window.claude = { use: () => new Promise(() => {}) }; });
  await ctx.addInitScript(() => { window.__cover = []; const t0 = performance.now();
    const f = () => { const i = document.getElementById('intro'), bg = i && i.querySelector('.intro-bg'), sc = document.getElementById('scrim');
      const intro = i && getComputedStyle(i).visibility !== 'hidden' ? Math.min(+getComputedStyle(i).opacity, bg ? +getComputedStyle(bg).opacity : 0) : 0;
      window.__cover.push([Math.round(performance.now() - t0), intro, sc && !sc.hidden ? +getComputedStyle(sc).opacity : 0]); requestAnimationFrame(f); };
    requestAnimationFrame(f); });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.goto(URL); await page.waitForTimeout(3600);
  const log = await page.evaluate(() => window.__cover), bare = log.filter(x => x[1] < 0.98 && x[2] < 0.98);
  const card = await page.evaluate(() => !document.getElementById('scrim').hidden && !!document.querySelector('#scrim .pr'));
  check('a first open' + (host ? ' in Claude' : '') + ': in ' + log.length + ' frames, Today never shows before the first card, and the card is up', log.length > 60 && bare.length === 0 && card, { bare: bare.slice(0, 4), card });
  await ctx.close(); }

check('no page errors', errors.length === 0, errors.slice(0, 5));
finish();
await browser.close();
