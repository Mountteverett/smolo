// Characters (0.7.0): six climbers to pick from, on first open and any time after; the pick does every move, shows in the top bar and on the ladder.
import { browser, open, check, finish, run, ls, shot as rawShot, still, playThrough, errors, checkin } from './lib6.mjs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const kind = page => page.locator('#scrim').getAttribute('data-kind');
const base = { v: 2, placed: true, based: true, intensity: 1, rung: 6, xp: 240, streak: 3, best: 5, lastDone: '2026-12-06', joined: 20790, sessions: 7, lv: { push: 1, legs: 1, core: 1, cardio: 1 }, seenPlans: true, seenDials: true };
const face = page => page.evaluate(() => { const b = document.getElementById('buddy'), f = b.querySelector('svg'), r = b.getBoundingClientRect(), c = document.querySelector('.chips').getBoundingClientRect(); return { label: b.getAttribute('aria-label'), mood: f ? f.dataset.mood : null, head: f ? getComputedStyle(f.querySelector('.c-hd')).display : null, shown: r.top >= c.top - 1 && r.bottom <= c.bottom + 1, w: Math.round(r.width) }; });

// ---------- the rules ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => { const C = window.RungCore, ids = C.CHARS.map(c => c.id); let parts = true, n = 0;
    const box = document.createElement('div'); document.body.appendChild(box);
    for (const id in C.FIGS) for (const ch of ids) { box.innerHTML = C.figMarkup(id, C.FIGS[id].kf[0], null, 'x', null, { ch }); const f = box.firstChild; n++; if (f.querySelectorAll('.live .cj').length !== 18 || f.querySelectorAll('.live path.cj').length !== 15 || f.querySelectorAll('.live .c-hd').length !== 1 || f.dataset.char !== ch) parts = false; }
    box.remove();
    return { ids, names: C.CHARS.map(c => c.name), fresh: C.fresh().char, bad: C.normalize({ char: 'nobody' }).char, obj: C.normalize({ char: { a: 1 } }).char, kept: C.normalize({ char: 'bolt' }).char, old: C.normalize({ v: 2, placed: true }).char, parts, n }; });
  check('six climbers, each with its own name', r.ids.length === 6 && new Set(r.ids).size === 6 && new Set(r.names).size === 6, r.names);
  check('a new climber starts as Ace; a saved pick is kept; an unknown one falls back to Ace', r.fresh === 'ace' && r.kept === 'bolt' && r.bad === 'ace' && r.obj === 'ace' && r.old === 'ace', r);
  check('every figure draws as every climber: ' + r.n + ' drawings, each with all its parts and one head', r.parts && r.n >= 300, r.n);
  await ctx.close();
}

// ---------- first open ----------
{
  const { page, ctx } = await open(URL, { viewport: { width: 393, height: 659 } });
  await run(page, 300);
  const g = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { h1: s.querySelector('.h1').textContent, cards: [...s.querySelectorAll('.charcard')].map(c => c.dataset.c + ':' + c.getAttribute('aria-pressed') + ':' + (c.querySelector('svg') ? c.querySelector('svg').dataset.char : '')), fits: s.scrollHeight <= s.clientHeight, dots: s.querySelectorAll('.ci-dots i').length, on: s.querySelectorAll('.ci-dots i.on').length }; });
  check('first open: pick your climber, six cards, Ace marked', await kind(page) === 'placement' && g.h1 === 'Your streak starts today' && g.cards.join(' ') === 'ace:true:ace juno:false:juno rio:false:rio kit:false:kit sol:false:sol bolt:false:bolt', g);
  check('it is step 1 of 10 and fits the sheet without scrolling', g.dots === 10 && g.on === 1 && g.fits, g);
  const pose = () => page.evaluate(() => [...document.querySelectorAll('.charcard svg')].map(f => f.querySelectorAll('.live .cj')[1].getAttribute('d')).join(','));
  const p1 = await pose(); await run(page, 300); const p2 = await pose();
  check('the six climbers are moving', p1 !== p2);
  await shot(page, 'B01-pick');
  await page.locator('#scrim .charcard[data-c="sol"]').click(); await run(page, 60);
  check('after the climber comes the goal: eight reasons to pick from (0.25.2)', /What brings you here\?/.test(await page.locator('#scrim .h1').textContent()) && await page.locator('#scrim [data-goal]').count() === 8 && (await ls(page)).char === 'sol');
  await page.locator('#scrim [data-goal="habit"]').click(); await run(page, 60); await page.locator('#scrim [data-a="next"]').click(); await run(page, 60);
  check('the goal is kept', (await ls(page)).goal === 'habit');
  const q = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'), f = s.querySelector('#ciFig svg'); return { eye: s.querySelector('.eyebrow').textContent, fig: f ? f.dataset.char : null, label: f ? f.getAttribute('aria-label') : null, on: s.querySelectorAll('.ci-dots i.on').length, fits: s.scrollHeight <= s.clientHeight }; });
  check('then question 1, with the climber picked', q.eye === 'Question 1 of 5' && q.on === 3 && (await ls(page)).char === 'sol', q);
  check('the climber shows the move the question is about', q.fig === 'sol' && q.label === 'Push-up' && q.fits, q);
  check('the top bar already wears the new face', (await face(page)).label === 'Your partner: Sol. Open the You tab');
  await shot(page, 'B02-question');
  const figs = [];
  for (const a of [2, 2, 1, 2, 0]) { figs.push(await page.locator('#ciFig svg').getAttribute('aria-label')); await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await run(page, 60); }
  check('each question has its own demonstration', figs.join('|') === 'Push-up|Squat|Forearm plank|High-knee march|Jump squat', figs);
  check('the summary has no figure left running, and Back returns through the questions', await page.locator('#scrim #ciFig').count() === 0 && /where you are right now/.test(await page.locator('#scrim').textContent()));
  for (let i = 0; i < 7; i++) { await page.locator('#scrim [data-a="back"]').click(); await run(page, 40); }   // five questions, the goal, then the climbers
  check('Back all the way returns to the climbers, with the pick marked', await page.locator('#scrim .charcard[aria-pressed="true"]').getAttribute('data-c') === 'sol' && await page.locator('#scrim [data-a="back"]').count() === 0);
  await page.locator('#scrim .charcard[data-c="juno"]').click(); await run(page, 60);
  check('picking again changes it', (await ls(page)).char === 'juno');
  await page.locator('#scrim [data-a="skip"]').click(); await run(page, 300);
  check('skipping the questions keeps the climber and the goal', await page.locator('#scrim').isHidden() && (await ls(page)).char === 'juno' && (await ls(page)).goal === 'habit' && (await ls(page)).placed === true && (await ls(page)).based === true)   /* since 0.17.0 the answers are kept as soon as the questions end */;
  await ctx.close();
}
{
  // the smallest phone: the question figure steps aside so the answers stay on screen
  const { page, ctx } = await open(URL, { viewport: { width: 375, height: 548 } });
  await run(page, 300);
  const fits = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return s.scrollHeight <= s.clientHeight; });
  await page.locator('#scrim .charcard[data-c="kit"]').click(); await run(page, 60);
  const goalFits = await page.evaluate(() => { const p = document.querySelector('#scrim .ci-pane'); return p.scrollHeight <= p.clientHeight + 1; });
  check('375x548: the climbers fit, and so do the eight reasons after them (0.25.2)', fits && goalFits && await page.locator('#ciFig svg').count() === 0 && await page.locator('#scrim .opt').count() === 8);
  await ctx.close();
}

// ---------- the face in the top bar ----------
{
  const a = await open(URL, { state: Object.assign({}, base, { char: 'rio' }) });
  let f = await face(a.page);
  check('top bar: the climber, with a bead of sweat while the streak waits on today', f.label === 'Your partner: Rio. Open the You tab' && f.mood === '1' && f.shown && f.w === 32, f);
  await a.ctx.close();
  const b = await open(URL, { state: Object.assign({}, base, { char: 'rio', lastDone: '2026-12-07' }) });
  f = await face(b.page);
  check('glad once today is done', f.mood === 'glad' && f.shown, f);
  await b.ctx.close();
  const c = await open(URL, { state: Object.assign({}, base, { char: 'rio', streak: 0, lastDone: null }) });
  f = await face(c.page);
  check('plain when there is no streak to lose', f.mood === '0', f);
  await c.ctx.close();
  const d = await open(URL, { state: Object.assign({}, base, { char: 'bolt', haptics: false }) });
  f = await face(d.page);
  await d.page.locator('#todayBtn').click(); await run(d.page, 200);
  const inSession = await d.page.evaluate(() => getComputedStyle(document.querySelector('#session .stage .c-hd')).display);
  check('with dial vibration off the climber keeps its head (top bar and workout)', f.head !== 'none' && inSession !== 'none', { f, inSession });
  await d.ctx.close();
  for (const [vp, st, want] of [[{ width: 320, height: 568 }, base, true], [{ width: 375, height: 667 }, Object.assign({}, base, { xp: 123456, streak: 365, best: 365 }), null], [{ width: 360, height: 640 }, base, true], [{ width: 430, height: 800 }, Object.assign({}, base, { xp: 123456, streak: 365, best: 365 }), true]]) {
    const e = await open(URL, { state: st, viewport: vp });
    f = await face(e.page);
    const w = await e.page.evaluate(() => { const t = document.querySelector('.top'), s = document.getElementById('chipStreak').getBoundingClientRect(), x = document.getElementById('xpN').getBoundingClientRect(); return { doc: document.documentElement.scrollWidth, top: t.scrollWidth, chipsIn: s.left >= 0 && x.right <= innerWidth, brand: document.querySelector('.brand').getBoundingClientRect().right <= s.left }; });
    check(vp.width + ' wide' + (st.xp > 9999 ? ', big numbers' : '') + ': the bar never spills; the face ' + (want === null ? 'steps aside if it must' : want ? 'shows' : 'steps aside'), w.doc === vp.width && w.top === vp.width && w.chipsIn && w.brand && (want === null || f.shown === want), { w, shown: f.shown });
    await e.ctx.close();
  }
}

// ---------- changing it later ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { char: 'juno' }), viewport: { width: 393, height: 659 } });
  await page.locator('#buddy').click(); await run(page, 200); await page.locator('#tab-you [data-a="chars"]').click(); await run(page, 200);
  const g = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { fits: s.scrollHeight <= s.clientHeight, pressed: s.querySelector('.charcard[aria-pressed="true"]').dataset.c, n: s.querySelectorAll('.charcard svg').length }; });
  check('tapping the face opens the climbers, with the current one marked', await kind(page) === 'chars' && g.pressed === 'juno' && g.n === 6 && g.fits, g);
  await page.locator('#scrim .charcard[data-c="bolt"]').click(); await run(page, 60);
  check('a tap swaps at once: saved, marked, and the top bar follows', (await ls(page)).char === 'bolt' && await page.locator('#scrim .charcard[aria-pressed="true"]').count() === 1 && await page.locator('#scrim .charcard[aria-pressed="true"]').getAttribute('data-c') === 'bolt' && (await face(page)).label === 'Your partner: Bolt. Open the You tab');
  await shot(page, 'B03-chooser');
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 400);
  check('Done closes it', await page.locator('#scrim').isHidden());
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 80);
  check('You tab: Your climber shows the name', /Your partner\s*Bolt/.test(await page.locator('#you [data-a="chars"]').textContent()));
  await page.locator('#you [data-a="chars"]').click(); await run(page, 200);
  await page.locator('#scrim .charcard[data-c="kit"]').click(); await run(page, 60); await page.keyboard.press('Escape'); await run(page, 400);
  check('and opens the same sheet; the row updates', /Your partner\s*Kit/.test(await page.locator('#you [data-a="chars"]').textContent()) && (await ls(page)).char === 'kit');
  // the ladder
  await page.locator('#nav button[data-tab="ladder"]').click(); await run(page, 100);
  const l = await page.evaluate(() => { const c = document.querySelectorAll('.rung .climber'), now = document.querySelector('.rung.now'), k = now.querySelector('.climber'), kb = k.getBoundingClientRect(), rb = now.querySelector('.rb').getBoundingClientRect(), lad = document.getElementById('ladder').getBoundingClientRect();
    return { n: c.length, on: !!k, char: k.querySelector('svg').dataset.char, dx: Math.round((kb.left + kb.width / 2) - (lad.left + 44)), feet: Math.round(rb.top - kb.bottom), gnd: getComputedStyle(k.querySelector('.gnd')).display, h: Math.round(kb.height) }; });
  check('the ladder: one climber, yours, standing on the rung you are on', l.n === 1 && l.on && l.char === 'kit' && Math.abs(l.dx) <= 2 && l.feet >= -6 && l.feet <= 2 && l.gnd === 'none', l);
  await shot(page, 'B04-ladder');
  // a workout
  await page.locator('#nav button[data-tab="today"]').click(); await run(page, 80);
  await page.locator('#todayBtn').click(); await run(page, 200);
  const seen = [];
  for (let g2 = 0; g2 < 60; g2++) {
    const st = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s), f = q('.stage svg'); return { top: q('#sCount').textContent, c: f ? f.dataset.char : '', m: f ? f.dataset.mood : '', a: ['feelsave', 'skiprest', 'skip'].find(a => q('[data-a="' + a + '"]')) }; });
    if (st.a === 'feelsave' || !st.a) break;
    seen.push(st.top + ':' + st.c + ':' + st.m);
    await page.locator('#session [data-a="' + st.a + '"]').click(); await run(page, 80);
  }
  check('in a workout every figure is the climber, tiring move by move (rests show the next move the same way)', seen.join(' ') === '1/5:kit:0 Rest:kit:0 2/5:kit:0 Rest:kit:1 3/5:kit:1 Rest:kit:1 4/5:kit:1 Rest:kit:2 5/5:kit:2', seen);
  // every move was skipped, so since 0.8.0 the session closes by itself with a note instead of asking how it felt
  check('a workout with every move skipped closes without the last question', await page.locator('#session').isHidden() && /didn’t count/.test(await page.locator('#toast').textContent()));
  // reset keeps the climber
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 80);
  await page.locator('#you [data-a="reset"]').click(); await run(page, 150); await page.locator('#scrim [data-a="yes"]').click(); await run(page, 400);
  check('Reset my progress keeps the climber and offers the pick again', await kind(page) === 'placement' && await page.locator('#scrim .charcard[aria-pressed="true"]').getAttribute('data-c') === 'kit' && (await ls(page)).rung === 0);
  await ctx.close();
}

// ---------- the last question: the face answers the dial ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { char: 'juno' }), viewport: { width: 393, height: 659 } });
  await page.locator('#todayBtn').click(); await run(page, 200);
  const end = await playThrough(page);
  const f = () => page.evaluate(() => { const x = document.querySelector('#feelFace svg'), b = document.querySelector('#session .s-body'); return [x.dataset.mood, x.getAttribute('style').indexOf('#EBC09E') > -1, b.scrollHeight - b.clientHeight].join(); });
  const seen = [await f()];
  for (const d of [-1, -1, 1, 1, 1, 1]) { await page.locator('.tap[data-for="feel"][data-step="' + d + '"]').click(); await run(page, 40); seen.push(await f()); }
  check('How did that feel? The climber looks the way the answer reads, from glad at too easy to worn out at too hard', end === 'feelsave' && seen.join(' ') === '1,true,0 0,true,0 glad,true,0 0,true,0 1,true,0 2,true,0 2,true,0', seen);
  await shot(page, 'B06-feel');
  await ctx.close();
}

// ---------- the move list, dark theme and reduced motion ----------
{
  const { page, ctx } = await open(URL, { dark: true, reduced: true, state: Object.assign({}, base, { char: 'sol' }) });
  await page.locator('#mixBtn').click(); await run(page, 150);
  await page.locator('#mList .mvbtn').nth(1).click(); await run(page, 150);
  check('See the moves: a tapped move is shown by the climber', (await page.locator('#mStage svg').getAttribute('data-char')) === 'sol');
  await page.keyboard.press('Escape'); await run(page, 400);
  await page.locator('#buddy').click(); await run(page, 200); await page.locator('#tab-you [data-a="chars"]').click(); await run(page, 200);
  check('dark theme, reduced motion: the six climbers still draw, standing still', await page.locator('#scrim .charcard svg').count() === 6 && await page.locator('#scrim .charcard svg .ghost').count() === 6);
  await shot(page, 'B05-dark');
  await ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
