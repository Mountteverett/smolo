// 0.30.2 (build order 8): the lead-in. The start screen replaces the begin card (Smolo, the segments, one line, Music, Go); Go is the one tap
// to the first move; the count-in before every move is a stone clock whose hand turns once a second; pause holds it; the zones work throughout.
import { APP_URL } from './where.mjs';
import { browser, open, run, check, errors, finish } from './lib6.mjs';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 3, sessions: 3, seenDials: true, mode: 'program', goals: ['back'], goal: 'habit', streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, lv: L(1), feelLes: 3 };
const S = page => page.evaluate(() => { const s = window.SmoloCore.session(); return s ? { i: s.i, phase: s.phase, sub: s.sub, paused: !!s.paused } : null; });
const sfx = page => page.evaluate(() => { const l = window.SmoloCore.sfxLog(), n = l.slice(); l.length = 0; return n.map(x => x.name || x); });
const zone = async (page, which) => { const b = await page.locator('#sZones').boundingBox(); const x = which === 'back' ? .1 : (which === 'skip' ? .9 : .5); await page.mouse.click(b.x + b.width * x, b.y + b.height * .45); };
const until = async (page, f, max = 60, ms = 100) => { for (let k = 0; k < max; k++) { const s = await S(page); if (s && f(s)) return s; await run(page, ms); } return S(page); };
const opening = async (opts = {}) => { const o = await open(APP_URL, Object.assign({ follow: true, kept: true, program: true, dials: false, state: base }, opts)); await run(o.page, 400); await o.page.locator('#todayBtn').click(); await run(o.page, 1800); return o; };
try {
  // ---------- the start screen ----------
  { const { ctx, page } = await opening();
    const s0 = await S(page), scr = await page.evaluate(() => { const q = s => document.querySelector(s), go = q('#sActions [data-a="start"]'), a = document.getElementById('smA'), r = go && go.getBoundingClientRect(), b = a && a.querySelector('svg').getBoundingClientRect();
      return { card: !document.getElementById('sCard').hidden, line: (q('#sBody .ld-line') || {}).textContent, segs: document.querySelectorAll('#sBody .ld-segs i').length, n: window.SmoloCore.session().steps.length, go: go && go.textContent, music: (q('#sActions [data-a="music"]') || {}).textContent, wide: go && r.width > 300, zones: !document.getElementById('sZones').hidden, skip: (q('#zSkip') || { dataset: {} }).dataset.a }; });
    check('the start screen replaces the begin card: no card; the segments, the line with the real length, Play music, and Start workout (buttons are verbs)', s0.sub === 'lead' && !scr.card && scr.segs === scr.n && scr.line === '3 minutes, right where you are.' && scr.go === 'Start workout' && scr.music === 'Play music' && scr.wide, [s0, scr]);
    check('the zones work on the start screen (skip is the right one)', scr.zones && scr.skip === 'skip', scr);
    await run(page, 2500); await page.waitForTimeout(800);
    const on = await page.evaluate(() => { const go = document.querySelector('#sActions [data-a="start"]').getBoundingClientRect(), m = document.querySelector('#sActions [data-a="music"]').getBoundingClientRect(), a = document.getElementById('smA'), b = a.querySelector('svg').getBoundingClientRect();
      return { bottom: Math.round(b.bottom), top: Math.round(go.top), x: Math.round(b.left + b.width / 2), goX: [Math.round(go.left), Math.round(go.right)], clear: b.left > m.right || b.right < m.left || b.bottom <= m.top, hidden: a.hidden }; });
    check('Smolo stands on Go, clear of the Music button', !on.hidden && Math.abs(on.bottom - on.top) < 6 && on.x > on.goX[0] && on.x < on.goX[1] && on.clear, on);
    // Music opens the sheet; coming back finds the start screen as it was
    await page.locator('#sActions [data-a="music"]').click(); await run(page, 500);
    const sheet = await page.evaluate(() => !document.getElementById('scrim').hidden && /Music|playlist/i.test(document.getElementById('scrim').innerText));
    await page.locator('#scrim [data-a="x"]').click(); await run(page, 600);
    const back = await S(page), line2 = await page.locator('#sBody .ld-line').count();
    check('Music opens the Music sheet, and closing it finds the start screen unchanged', sheet && back.sub === 'lead' && line2 === 1, [sheet, back]);
    // Go: one tap to the first move; no card between; the count-in is the clock
    sfx(page); await page.locator('#sActions [data-a="start"]').click(); await run(page, 200);
    const g0 = await S(page), card = await page.evaluate(() => !document.getElementById('sCard').hidden);
    const r = await until(page, s => s.sub === 'ready', 40, 100);
    const clk = await page.evaluate(() => ({ clock: !!document.querySelector('#sBody .dose .clk'), n: (document.querySelector('#sBody .clk-n') || {}).textContent, big: getComputedStyle(document.getElementById('doseN')).display }));
    check('Go is the one tap: no card, Smolo goes into the body, then the count-in shows the clock (3 in its middle)', !card && (g0.sub === 'into' || g0.sub === 'ready') && r.sub === 'ready' && clk.clock && clk.n === '3' && clk.big === 'none', [g0, r, clk]);
    // the hand turns once a second: three turns, one go at the end, 3 s in all
    const turns = () => page.evaluate(() => { const h = document.querySelector('#sBody .clk-h'); return h ? h.getAnimations().length : -1; });
    const seen = [await turns()];
    await run(page, 1000); seen.push(await page.locator('#sBody .clk-n').textContent()); await run(page, 1000); seen.push(await page.locator('#sBody .clk-n').textContent());
    const pre = await S(page); await run(page, 1050); const post = await S(page), snd = await sfx(page);
    check('the count-in lasts 3 s: 3, 2, 1 in the clock, then the move runs and the clock is gone', seen[1] === '2' && seen[2] === '1' && pre.sub === 'ready' && post.sub === 'run' && (await page.locator('#sBody .clk').count()) === 0, [seen, pre, post]);
    check('a count sound on each number and the go sound once, at the end', snd.filter(x => x === 'count').length === 3 && snd.filter(x => x === 'go').length === 1 && snd.lastIndexOf('go') > snd.lastIndexOf('count'), snd);
    await ctx.close(); }
  // ---------- pause in the count-in ----------
  { const { ctx, page } = await opening();
    await page.locator('#sActions [data-a="start"]').click(); await until(page, s => s.sub === 'ready', 40, 100); await run(page, 400);
    await zone(page, 'pause'); await run(page, 100);
    const p0 = await page.evaluate(() => ({ n: document.querySelector('#sBody .clk-n').textContent, st: document.querySelector('#sBody .clk-h').getAnimations().map(a => a.playState).join() }));
    await run(page, 4000); const p1 = await S(page), n1 = await page.locator('#sBody .clk-n').textContent();
    check('pause in the count-in holds the clock: the hand stops and the number does not move', p1.paused && p1.sub === 'ready' && p0.n === n1 && /paused/.test(p0.st), [p0, p1, n1]);
    await page.waitForTimeout(300); await zone(page, 'pause'); await run(page, 3200);
    check('a tap goes on from the same point', (await S(page)).sub === 'run');
    await ctx.close(); }
  // ---------- skip from the start screen and from the count-in ----------
  { const { ctx, page } = await opening();
    await zone(page, 'skip'); await run(page, 900); const k0 = await S(page);
    check('skip on the start screen skips the first move: on to the rest before move 2', k0.i === 1 && k0.phase === 'rest', k0);
    await page.locator('#session [data-a="skiprest"]').click(); await until(page, s => s.sub === 'ready', 40, 100);
    const c0 = await page.locator('#sBody .clk').count(); await zone(page, 'skip'); await run(page, 900); const k1 = await S(page);
    check('the clock counts in every move, and skip in the count-in skips that move', c0 === 1 && k1.i === 2 && k1.phase === 'rest', [c0, k1]);
    await ctx.close(); }
  // ---------- Everett, Dec 13: a faint skip mark now and then during a move; the back zone shows after Slower, Faster or a skip ----------
  { const { ctx, page } = await opening();
    await page.locator('#sActions [data-a="start"]').click(); await until(page, s => s.sub === 'run', 60, 100);
    const peek = await page.evaluate(() => { const z = document.getElementById('zSkip'), b = getComputedStyle(z, '::before'), a = getComputedStyle(z.querySelector('.za')); return { strip: b.content !== 'none' && /zpeek/.test(b.animationName), arrow: a.display !== 'none' && /zpeekA/.test(a.animationName), iter: b.animationIterationCount }; });
    check('during a move the skip strip and arrow come back now and then, faint (an endless slow fade, not always on)', peek.strip && peek.arrow && peek.iter === 'infinite', peek);
    for (let g = 0; g < 8 && !(await page.locator('#sActions [data-a="faster"]').count()); g++) {   // on to a counted move, which has Slower and Faster
      await zone(page, 'skip'); await run(page, 900); if ((await S(page)).phase === 'rest') { await page.locator('#session [data-a="skiprest"]').click(); }
      await until(page, s => s.phase === 'move' && s.sub === 'run', 60, 100); }
    await run(page, 1200);
    const z0 = await page.evaluate(() => document.getElementById('sZones').className);
    await page.locator('#sActions [data-a="faster"]').click(); await run(page, 100);
    const z1 = await page.evaluate(() => document.getElementById('sZones').className); await run(page, 1100); const z2 = await page.evaluate(() => document.getElementById('sZones').className);
    check('a tap on Faster shows the back zone, shaded with its mark, for a second', !/h-l/.test(z0) && /h-l/.test(z1) && !/h-l/.test(z2), [z0, z1, z2]);
    await zone(page, 'skip'); await run(page, 900);
    const z3 = await page.evaluate(() => ({ cls: document.getElementById('sZones').className, ph: window.SmoloCore.session().phase }));
    check('a skip shows the back zone on the rest, so it can be undone', z3.ph === 'rest' && /h-l/.test(z3.cls), z3);
    await ctx.close(); }
  // ---------- reduced motion: the numbers change, no hand turns ----------
  { const { ctx, page } = await opening({ reduced: true });
    await page.locator('#sActions [data-a="start"]').click(); await until(page, s => s.sub === 'ready', 40, 100);
    const a = await page.evaluate(() => document.querySelector('#sBody .clk-h').getAnimations().length);
    check('with reduced motion the clock counts with no turning hand', a === 0, a);
    await ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the lead-in suite ran to the end', false, e.message.slice(0, 400)); }
finish();
await browser.close();
