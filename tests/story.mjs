// 0.28.0 (build order 6, Everett's walk-through of Dec 12): the workout screen works like a story. Three tap zones below the progress bar
// (back, pause, skip, the skip strip drawn on the right), the count with its goal as big as the rep, rest that brings in the next move at
// 3 seconds and grows into it, and a Start button that drops in and breathes.
import { APP_URL } from './where.mjs';
import { browser, open, run, still, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 } };
const ui = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s), z = document.getElementById('sZones');
  return { acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(), name: (q('.s-name') || {}).textContent || '', count: document.getElementById('sCount').textContent,
    rest: !!q('.resttake'), nx: !!q('.resttake.nx'), paused: document.getElementById('session').classList.contains('paused'), zones: !z.hidden, sub: window.SmoloCore.session() && window.SmoloCore.session().sub }; });
const zone = async (page, which) => { let b = await page.locator('#sZones').boundingBox(); for (let k = 0; k < 8 && !b; k++) { await run(page, 300); b = await page.locator('#sZones').boundingBox(); }   /* 0.29.1: the zones step back while Smolo goes in or out of the body */
  const x = which === 'back' ? .1 : (which === 'skip' ? .9 : .5); await page.mouse.click(b.x + b.width * x, b.y + b.height * .45); };
const startOf = async (page, W, extra = {}) => { await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 1800); await page.locator('#sActions [data-a="start"]').click(); await run(page, 1500); };   // 0.30.2: Go on the start screen, then Smolo into the body

// ---------- the three zones, at three widths ----------
for (const W of [320, 390, 430]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: W, height: 760 }, state: Object.assign({}, base, { lv: L(1) }) });
  await startOf(page, W);
  const idle = await ui(page), links = idle.acts;
  check(W + ' px: on the move screen the zones are on, and the text links Back and Skip are gone (How stays)', idle.zones && !/backstep|skip/.test(links) && /how/.test(links), links);
  const z = await page.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(), a = document.getElementById('sActions').getBoundingClientRect(), t = document.querySelector('#session .s-top').getBoundingClientRect();
    const names = [...document.querySelectorAll('#sZones button')].map(b => b.getAttribute('aria-label')), zs = getComputedStyle(document.getElementById('zSkip'), '::before');
    return { names, left: r('zBack').width / innerWidth, right: r('zSkip').width / innerWidth, top: Math.round(r('zMid').top - t.bottom), gap: Math.round(a.top - r('zMid').bottom), strip: zs.content !== 'none' && parseFloat(zs.opacity) > 0 && parseFloat(zs.opacity) < .2 }; });
  check(W + ' px: three buttons, back, pause and skip in that order, about a fifth, the rest, a fifth; from under the bar to above the buttons; during a move nothing is drawn (0.29.1)', z.names.join() === 'Back,Pause,Skip move' && Math.abs(z.left - .2) < .02 && Math.abs(z.right - .2) < .02 && z.top === 0 && z.gap === 0 && !z.strip, z);
  // skip, then back undoes it
  const m1 = (await ui(page)).name; await zone(page, 'skip'); await run(page, 700); const r1 = await ui(page);   /* the move's end, Smolo out of the body, takes 520 ms */
  check(W + ' px: a tap on the right zone skips the move', r1.rest || r1.name !== m1, r1);
  const rs = await page.evaluate(() => ({ a: document.getElementById('zSkip').dataset.a, n: document.getElementById('zSkip').getAttribute('aria-label') }));
  const strip = await page.evaluate(() => { const zs = getComputedStyle(document.getElementById('zSkip'), '::before'); return zs.content !== 'none' && parseFloat(zs.opacity) > 0 && parseFloat(zs.opacity) < .2; });
  check(W + ' px: on rest the right strip is drawn, faint, and skips the rest', r1.rest && rs.a === 'skiprest' && rs.n === 'Skip rest' && strip, { rs, strip });
  await zone(page, 'back'); await run(page, 300); const b1 = await ui(page);
  check(W + ' px: a skip by mistake is undone with the left zone', !b1.rest && b1.name === m1, b1);
  // pause in the middle, once going
  if (await page.locator('#sActions [data-a="start"]').count()) await page.locator('#sActions [data-a="start"]').click();   // following along, a move after Back starts itself
  await run(page, 3200 + 1500);
  await zone(page, 'pause'); await run(page, 100); const p1 = await ui(page); await zone(page, 'pause'); await run(page, 450); await zone(page, 'pause'); await run(page, 100); const p2 = await ui(page);
  check(W + ' px: a tap in the middle holds the move, the next one lets it go', p1.paused && !p2.paused, { p1: p1.paused, p2: p2.paused });
  // the buttons below the zones never trigger them
  const before = await ui(page); const isReps = /slower/.test(before.acts);
  for (const a of ['slower', 'faster', 'stop', 'how']) {
    if (!(await page.locator('#sActions [data-a="' + a + '"]').count())) continue;
    await page.locator('#sActions [data-a="' + a + '"]').click(); await run(page, 450);
    if (a === 'how') { await page.locator('#scrim [data-a="x"]').click(); await run(page, 450); }
  }
  const after = await ui(page);
  check(W + ' px: Slower, Faster, Stop here and How do their own jobs and never pause, back or skip' + (isReps ? '' : ' (a timed move: How only)'), !after.paused && (after.name === before.name || after.rest), { before, after });
  await ctx.close();
}

// ---------- the count: "1 / 12", the goal as big as the rep ----------
for (const W of [320, 390]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: W, height: 700 }, state: Object.assign({}, base, { lv: L(1) }) });
  await startOf(page, W);
  // skip to the first counted move; following along it starts itself, so its goal is set to 12 during the count-in
  for (let g = 0; g < 14; g++) { const k = await page.evaluate(() => { const s = window.SmoloCore.session(); return s.phase === 'move' ? s.steps[s.i].kind : 'rest'; }); if (k === 'reps') break; await zone(page, 'skip'); await run(page, 300); }
  if (await page.locator('#sActions [data-a="start"]').count()) await page.locator('#sActions [data-a="start"]').click();
  await run(page, 500); await page.evaluate(() => { const s = window.SmoloCore.session(); s.steps[s.i].amt = 12; s.pc.n = 12; });
  await run(page, 3200 + 300);
  const seen = new Set(); let c;
  for (let g = 0; g < 200; g++) {
    c = await page.evaluate(() => { const n = document.getElementById('doseN'), gl = document.getElementById('doseG'); if (!n || !gl) return null; const d = n.parentNode.getBoundingClientRect(), b = document.getElementById('sBody').getBoundingClientRect();
      return { n: n.textContent, g: gl.textContent, u: document.getElementById('doseU').textContent, fs: [getComputedStyle(n).fontSize, getComputedStyle(gl).fontSize], col: [getComputedStyle(n).color, getComputedStyle(gl).color], fits: d.right <= b.right + .5 && gl.getBoundingClientRect().right <= b.right + .5 && Math.abs(n.getBoundingClientRect().bottom - gl.getBoundingClientRect().bottom) < 2, label: n.parentNode.getAttribute('aria-label') }; });
    if (!c) break; seen.add(c.u);
    if (c.n === '12') break;
    await run(page, 400);
  }
  check(W + ' px: at the last rep it reads "12 / 12": both numbers the same size, the goal in mute, on one line inside the screen', c && c.n === '12' && c.g === '/ 12' && c.fs[0] === c.fs[1] && c.col[0] !== c.col[1] && c.fits, c);
  check(W + ' px: read aloud as "Rep 12 of 12"', c && c.label === 'Rep 12 of 12', c && c.label);
  check(W + ' px: no "3 to go" or "2 to go"; the last rep says "Last one"', ![...seen].some(u => /to go/.test(u)) && seen.has('Last one'), [...seen]);
  await ctx.close();
}

// ---------- rest: the next move from 3 s, then it grows into the move; no blank frame ----------
for (const reduced of [false, true]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, reduced, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(1) }) });
  await startOf(page, 390); await run(page, 3200);   /* 0.30.2: startOf taps Go; Smolo goes into the body, then the count-in */
  for (let g = 0; g < 900; g++) { if ((await ui(page)).rest) break; await run(page, 200); }
  const secs = await page.evaluate(() => window.SmoloCore.session().plan.rest);
  await run(page, 2700); const at27 = await ui(page); await run(page, 500); const at32 = await ui(page);
  if (!reduced) check('a ' + secs + '-second rest shows the rest first, then the next move from 3 s in', secs >= 6 && !at27.nx && at32.nx, { secs, at27: at27.nx, at32: at32.nx });
  // the hand-over, in real time (the page clock holds animation frames, the animations themselves run on real time): sampled every 25 ms
  const sample = () => page.evaluate(() => { const b = document.getElementById('sBody'), st = document.getElementById('stage'), name = b.querySelector('.s-name');
    const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; return r.width > 0 && r.height > 0 && o > .05; };
    return { rest: !!b.querySelector('.resttake'), blank: !vis(st) && !vis(name), anims: st ? st.getAnimations().map(a => (a.effect.getKeyframes()[0] || {}).transform || 'opacity').join('|') : '' }; });
  await page.locator('#sZones [data-a="skiprest"]').click();
  const fr = []; for (let k = 0; k < 16; k++) { fr.push(await sample()); await page.waitForTimeout(25); }
  const moveFrames = fr.filter(x => !x.rest);
  check((reduced ? 'reduced motion: ' : '') + 'from rest to the move no frame is blank (' + fr.length + ' samples over 400 ms)', fr.length === 16 && fr.every(x => !x.blank), fr.filter(x => x.blank).slice(0, 3));
  if (!reduced) check('the next move\'s figure grows into the move screen: it starts translated and scaled, on --t-move', moveFrames.length && /translate\(.*scale\(/.test(moveFrames[0].anims), moveFrames[0]);
  else check('reduced motion: the hand-over is a fade; nothing on the move screen moves', moveFrames.every(x => !/translate|scale/.test(x.anims)), moveFrames[0]);
  await ctx.close();
}
// a rest shorter than 6 s shows the next move from the start
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { lv: L(1) }) });
  await startOf(page, 390); await page.evaluate(() => { window.SmoloCore.session().plan.rest = 5; });
  await run(page, 3200);
  for (let g = 0; g < 900; g++) { if ((await ui(page)).rest) break; await run(page, 200); }
  await run(page, 100); check('a 5-second rest shows the next move from the start', (await ui(page)).nx);
  await ctx.close(); }

// ---------- the Start button drops in and breathes; the first workout names the zones once ----------
for (const reduced of [false, true]) {
  const { ctx, page } = await open(URL, { follow: true, reduced }); await run(page, 600);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 450);
  await page.locator('#scrim [data-begin="fresh"]').click(); await run(page, 700);
  const go = await page.evaluate(() => { const b = document.querySelector('#sActions .btn.primary[data-a="start"]'); return { go: b.classList.contains('go'), own: b.getAnimations().map(a => a.animationName), layer: getComputedStyle(b, '::before').animationName, iter: getComputedStyle(b, '::before').animationIterationCount }; });
  check((reduced ? 'reduced motion: ' : '') + 'at the start of a workout Go drops in' + (reduced ? ' as a fade' : ' once') + ', and does not breathe (0.28.1: Smolo nudges it instead)', go.go && go.own.includes('stdrop') && go.layer === 'none', go);
  await still(page, 700);
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 200);
  const h = await page.evaluate(() => ({ hint: document.getElementById('sZones').classList.contains('hint'), labels: [...document.querySelectorAll('#sZones .zl')].map(l => getComputedStyle(l).opacity === '1' ? l.textContent : '').join(), sub: window.SmoloCore.session().sub }));
  await run(page, reduced ? 3000 : 4780 + 1100); const h2 = await page.evaluate(() => ({ hint: document.getElementById('sZones').classList.contains('hint'), sub: window.SmoloCore.session().sub }));
  check((reduced ? 'reduced motion: ' : '') + 'first workout only: the three zones are shown once (0.29.1: a second each), then Smolo goes into the body and the count-in starts', h.hint && h.sub === 'hint' && !h2.hint && h2.sub === 'ready', { h, h2 });
  await ctx.close();
}
{ const { ctx, page } = await open(URL, { follow: true }); await run(page, 600);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 450); await page.locator('#scrim [data-begin="fresh"]').click(); await run(page, 700);
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 300); await zone(page, 'pause'); await run(page, 50);
  const s = await ui(page); await run(page, 1100); const s2 = await ui(page);
  check('a tap during the zones\' first showing goes straight on (Smolo into the body, then the count-in) and pauses nothing', s.sub === 'into' && s2.sub === 'ready' && !s.paused && !s2.paused, { s, s2 });
  await ctx.close(); }
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { lv: L(1) }) });
  await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 1800); await page.locator('#sActions [data-a="start"]').click(); await run(page, 100); const a1 = await ui(page); await run(page, 1100); const a2 = await ui(page);
  check('after the first workout the zones are not named again: Go sends Smolo into the body, then the count-in', a1.sub === 'into' && !/hint/.test(a1.sub) && a2.sub === 'ready', { a1: a1.sub, a2: a2.sub });
  await ctx.close(); }

check('no page errors', errors.length === 0, errors.slice(0, 5));
finish();
await browser.close();
