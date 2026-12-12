// 0.25.2: a pop-up can be pulled down and away, and every pop-up leaves by sliding down off the screen.
// Everett, Dec 10 17:36, with a sheet’s grab bar circled: "I should be able to slide this down. Any pop up should slide down and away".
import { browser, open, run, still, check, errors, finish } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, lv: L(1) };
const vp = { width: 390, height: 844 };
// A finger, through the browser's own touch input: down at (x, y), then down the screen by dy in steps. The page clock is the test's own, and
// events are stamped from it, so the clock is moved on between steps (gap) for the app to see a speed. hold: time spent on the last spot
// before letting go (speed zero). up: lift at the end.
const finger = async (page, x, y, dy, { steps = 6, gap = 40, hold = 160, up = true, dx = 0 } = {}) => {
  const cdp = await page.context().newCDPSession(page), pt = (px, py) => [{ x: Math.round(px), y: Math.round(py) }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x, y) });
  for (let i = 1; i <= steps; i++) { await page.clock.runFor(gap); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x + dx * i / steps, y + dy * i / steps) }); }
  if (hold) { await page.clock.runFor(hold); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x + dx, y + dy) }); }
  if (up) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  return cdp;
};
const sheet = page => page.evaluate(() => { const sc = document.getElementById('scrim'), s = sc.firstElementChild; if (sc.hidden || !s) return { open: false, kind: '' };
  const r = s.getBoundingClientRect(), m = new DOMMatrixReadOnly(getComputedStyle(s).transform); return { open: true, kind: sc.dataset.kind, top: Math.round(r.top), h: Math.round(r.height), ty: Math.round(m.m42), grab: getComputedStyle(s, '::before').display !== 'none', cls: s.className }; });
const ghost = page => page.evaluate(() => { const g = document.querySelector('.scrim.out'); if (!g) return null; const c = g.firstElementChild, cs = getComputedStyle(c), b = getComputedStyle(g, '::before'), m = new DOMMatrixReadOnly(cs.transform);
  return { kind: g.dataset.kind || '', anim: cs.animationName, ms: cs.animationDuration, pull: c.style.getPropertyValue('--pull'), ty: Math.round(m.m42), h: Math.round(c.getBoundingClientRect().height), opacity: cs.opacity, gOpacity: getComputedStyle(g).opacity, backdrop: b.animationName, taps: getComputedStyle(g).pointerEvents, ids: g.querySelectorAll('[id],[data-a]').length }; });
try {
  { const { ctx, page } = await open(URL, { kept: true, viewport: vp, state: base });
    await run(page, 500);
    // ---------- a bottom sheet (his picture showed the XP sheet, which is gone; the level sheet is the same kind of pop-up) ----------
    await page.locator('#lvChip').click(); await run(page, 400); await still(page, 400);
    const s0 = await sheet(page);
    check('the level sheet opens as a bottom sheet with a grab bar', s0.open && s0.grab && s0.top > 60 && s0.ty === 0, s0);
    // a short pull, held still, then let go: it follows the finger and settles back
    let cdp = await finger(page, 195, s0.top + 14, 48, { up: false });
    const mid = await sheet(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await still(page, 260); await run(page, 250);
    const back = await sheet(page);
    check('a short pull on the grab bar moves the sheet with the finger', mid.open && mid.ty >= 44 && mid.ty <= 50 && /pull/.test(mid.cls), mid);
    check('let go short of the mark and it settles back, still open, with no replay of its way in', back.open && back.ty === 0 && back.top === s0.top && /pulled/.test(back.cls) && !/\bpull\b|\bback\b/.test(back.cls), back);
    // a long pull: it closes, and leaves from where the finger left it
    cdp = await finger(page, 195, s0.top + 14, 150);
    const gone = await sheet(page), g1 = await ghost(page); await still(page, 150); const g2 = await ghost(page);
    check('pulled past the mark, the sheet closes', gone.open === false, gone);
    check('it leaves from where the finger left it and slides on down, at full strength, while only the backdrop fades', g1 && g1.anim === 'sheetout' && g1.ms === '0.3s' && g1.pull === '150.0px' && g1.opacity === '1' && g1.gOpacity === '1' && g1.backdrop === 'fadeout' && g1.taps === 'none' && g1.ids === 0 && g2 && g2.ty > 150 + 0.5 * g1.h, { g1, g2 });
    await still(page, 250); await run(page, 400);
    check('then the leaving copy is gone', (await ghost(page)) === null);
    // a flick: short but fast
    await page.locator('#lvChip').click(); await run(page, 400); await still(page, 400);
    await finger(page, 195, s0.top + 14, 44, { steps: 2, gap: 12, hold: 0 });
    check('a quick flick down closes it too, short of the distance mark', (await sheet(page)).open === false);
    await still(page, 350); await run(page, 400);
    // from the body of the sheet, not only the bar
    await page.locator('#lvChip').click(); await run(page, 400); await still(page, 400);
    await finger(page, 195, s0.top + Math.round(s0.h * .45), 160);
    check('the pull works from anywhere on the sheet, not only the bar', (await sheet(page)).open === false);
    await still(page, 350); await run(page, 400);
    // upward and sideways drags are not pulls
    await page.locator('#lvChip').click(); await run(page, 400); await still(page, 400);
    await finger(page, 195, s0.top + 200, -120); const up = await sheet(page);
    await finger(page, 120, s0.top + 200, 10, { dx: 150 }); const side = await sheet(page);
    check('an upward or a sideways drag leaves the sheet alone', up.open && up.ty === 0 && side.open && side.ty === 0, { up, side });
    // a tap on a button in the sheet is still a tap
    await page.locator('#scrim .btn.primary').tap(); await run(page, 600); await still(page, 300);
    const after = await page.evaluate(() => ({ sheet: !document.getElementById('scrim').hidden, session: !document.getElementById('session').hidden }));
    check('a tap on a button in the sheet is still a tap: "Done" closes it', !after.sheet && !after.session, after);
    await ctx.close(); }
  // ---------- every pop-up leaves the same way, however it is closed ----------
  { const { ctx, page } = await open(URL, { kept: true, viewport: vp, state: base });
    await run(page, 500);
    await page.locator('#lvChip').click(); await run(page, 400); await still(page, 400);
    await page.mouse.click(195, 40); const t0 = await ghost(page); await still(page, 160); const t1 = await ghost(page);
    check('closed by a tap outside, a sheet slides down and away as well: no fade in place', (await sheet(page)).open === false && t0 && t0.anim === 'sheetout' && t0.pull === '' && t0.opacity === '1' && t1 && t1.ty > 0.5 * t0.h, { t0, t1 });
    await still(page, 300); await run(page, 400);
    // a full-screen pop-up keeps its shape on the way out
    await page.locator('#musicBtn').click(); await run(page, 500); await still(page, 400);
    const m0 = await sheet(page); await page.locator('#scrim [data-a="x"]').click(); const mg = await ghost(page);
    check('a full-screen pop-up (music) leaves as the full screen it was', m0.kind === 'music' && m0.h === vp.height && mg && mg.kind === 'music' && mg.h === vp.height && mg.anim === 'sheetout', { m0, mg });
    await still(page, 400); await run(page, 400);
    await page.locator('#musicBtn').click(); await run(page, 500); await still(page, 400);
    await finger(page, 195, 300, 170);
    check('and it can be pulled down and away too', (await sheet(page)).open === false);
    await still(page, 400); await run(page, 400);
    // the streak sheet
    await page.locator('#chipStreak').click(); await run(page, 500); await still(page, 500);
    const st = await sheet(page); await finger(page, 195, 140, 170);
    check('so can the streak sheet', st.open && st.kind === 'streak' && (await sheet(page)).open === false, st);
    await still(page, 400); await run(page, 400);
    // a mouse
    await page.locator('#lvChip').click(); await run(page, 400); await still(page, 400);
    const sx = await sheet(page);
    await page.mouse.move(195, sx.top + 300); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(195, sx.top + 300 + i * 20); await run(page, 30); } await run(page, 150); await page.mouse.move(195, sx.top + 461); await page.mouse.up();
    await run(page, 50);
    const ms = await page.evaluate(() => ({ sheet: !document.getElementById('scrim').hidden, session: !document.getElementById('session').hidden }));
    check('a mouse can pull it away, and the click the mouse leaves behind starts nothing', !ms.sheet && !ms.session, ms);
    await still(page, 400); await run(page, 400);
    await ctx.close(); }
  // ---------- what a pull must not take ----------
  { const { ctx, page } = await open(URL, { kept: true, viewport: { width: 390, height: 560 }, state: base });
    await run(page, 500);
    // a sheet that has scrolled: the drag scrolls it back, it does not close it
    await page.locator('#lvChip').click(); await run(page, 400); await still(page, 400);
    const sc = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); s.scrollTop = 80; return { top: s.scrollTop, can: s.scrollHeight - s.clientHeight }; });
    await finger(page, 195, 300, 150); const kept = await sheet(page);
    check('a sheet whose content has scrolled is not pulled: the drag belongs to the scrolling', sc.can > 40 && sc.top > 0 && kept.open && kept.ty === 0, { sc, kept });
    await page.mouse.click(195, 12); await still(page, 400); await run(page, 400);
    await ctx.close(); }
  { const { ctx, page } = await open(URL, { kept: true, viewport: vp, state: { v: 2 } });
    await run(page, 800); await still(page, 500);
    const k0 = await sheet(page);
    if (k0.open) { await finger(page, 195, 200, 240); }
    const k1 = await sheet(page);
    check('setup is not a pop-up: a pull leaves it where it is', k0.open && (k0.kind === 'placement' || k0.kind === 'welcome') && k1.open && k1.kind === k0.kind && k1.ty === 0, { k0, k1 });
    await ctx.close(); }
  // ---------- over a workout ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, viewport: vp, state: base });
    await run(page, 500); await page.locator('#todayBtn').click(); await run(page, 2600);
    await page.locator('#session [data-a="start"]').click(); await run(page, 3200 + 2500);
    await page.locator('#sQuit').click(); await run(page, 400); await still(page, 400);
    const q0 = await sheet(page), p0 = await page.evaluate(() => document.getElementById('session').classList.contains('paused'));
    await finger(page, 195, q0.top + 14, 150); await run(page, 300);
    const q1 = await page.evaluate(() => ({ sheet: !document.getElementById('scrim').hidden, session: !document.getElementById('session').hidden, n: document.getElementById('doseN').textContent }));
    check('the "leave?" sheet over a workout pulls away like a tap outside: the workout is still there', q0.open && p0 && !q1.sheet && q1.session, { q0, p0, q1 });
    check('no page errors', errors.length === 0, errors.slice(0, 5));
    await ctx.close(); }
  // ---------- reduced motion ----------
  { const { ctx, page } = await open(URL, { kept: true, reduced: true, viewport: vp, state: base });
    await run(page, 500); await page.locator('#lvChip').click(); await run(page, 400); await still(page, 300);
    const r0 = await sheet(page); await finger(page, 195, r0.top + 14, 150);
    check('with reduced motion a pull still closes the sheet, with no leaving copy', r0.open && (await sheet(page)).open === false && (await ghost(page)) === null);
    await ctx.close(); }
} catch (e) { check('the pull suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
