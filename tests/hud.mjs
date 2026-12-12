import { APP_URL } from './where.mjs';
// The readout above the finger: while a knob is held, a capsule above it shows the dial's stops on a tape, the current one under the lens.
import { browser, open, check, finish, run, ls, step, val, shot as rawShot, still, knobBox, playThrough, errors } from './lib6.mjs';
const URL = APP_URL;
const base = { v: 2, placed: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const geo = page => page.evaluate(() => {
  const h = document.getElementById('hud'), r = h.getBoundingClientRect(), on = h.querySelector('.hud-i.on'), o = on && on.getBoundingClientRect(), a = document.getElementById('app').getBoundingClientRect();
  const k = document.querySelector('.knob.held'), kr = k && k.getBoundingClientRect(), lens = document.getElementById('hudLens').getBoundingClientRect(), cs = getComputedStyle(h);
  return { hidden: h.hidden, on: h.classList.contains('on'), word: h.classList.contains('word'), below: h.classList.contains('below'), cls: h.className, left: r.left, right: r.right, top: r.top, bottom: r.bottom, appL: a.left, appR: a.right, appT: a.top,
    txt: on ? on.textContent : null, n: h.querySelectorAll('.hud-i.on').length, items: [...h.querySelectorAll('.hud-i')].map(e => e.textContent).join('|'), rest: [...h.querySelectorAll('.hud-i')].findIndex(e => e.classList.contains('rest')),
    cap: document.getElementById('hudCap').textContent, capShown: getComputedStyle(document.getElementById('hudCap')).display !== 'none', onX: o ? o.left + o.width / 2 : null, lensX: lens.left + lens.width / 2, lensW: lens.width, onW: o ? o.width : 0,
    knobX: kr ? kr.left + kr.width / 2 : null, knobT: kr ? kr.top : null, knobB: kr ? kr.bottom : null, z: +cs.zIndex, zScrim: +getComputedStyle(document.getElementById('scrim')).zIndex, pe: cs.pointerEvents, opacity: +cs.opacity, aria: h.getAttribute('aria-hidden') };
});
const press = async (page, dial, fx = .5, fy = .5) => { const b = await knobBox(page, dial); await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy); await page.mouse.down(); await run(page, 30); return b; };
const sweep = async (page, b, from, deg) => { const cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width * .36, at = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)]; const n = Math.max(6, Math.round(Math.abs(deg) / 4)); for (let i = 0; i <= n; i++) { const p = at(from + deg * i / n); await page.mouse.move(p[0], p[1]); } await run(page, 30); };
const placed = g => g.on && !g.hidden && g.left >= g.appL + 8 && g.right <= g.appR - 8 && g.top >= g.appT + 4 && g.bottom <= g.knobT - 8 && Math.abs(g.onX - g.knobX) <= 1.5 && Math.abs(g.lensX - g.knobX) <= 1.5 && g.n === 1;

// ---------- Today: the two free dials ----------
{
  const { page, ctx } = await open(URL, { state: base });
  let g = await geo(page);
  check('at rest there is no readout', g.hidden && !g.on && g.aria === 'true');
  await step(page, 'time', 1); await run(page, 60); g = await geo(page);
  check('the plus button does not call it up: the number is in plain sight', g.hidden && (await ls(page)).tune.mins === 5);
  await step(page, 'time', -1); await run(page, 60);
  // touch the knob on its left rim
  let b = await press(page, 'time', .14); await still(page); g = await geo(page);
  check('a held knob shows its readout at once, above the knob and inside the screen', placed(g), g);
  check('it carries every stop, the one it is on under the lens', g.items === '3|5|10|15|20|30' && g.txt === '3' && g.txt === await page.locator('.dial[data-dial="time"] .k-num').textContent() && !g.word, [g.items, g.txt]);
  check('on the coach’s stop it says so, and the stop is marked', g.cap === 'min, Smolo’s pick' && g.rest === 0 && g.capShown, [g.cap, g.rest]);
  check('it never takes a touch, and screen readers skip it (the knob already speaks)', g.pe === 'none' && g.aria === 'true');
  await shot(page, 'h01-time-held');
  await sweep(page, b, -90, 100); await still(page); g = await geo(page);
  check('twist two notches: the tape follows to 10', placed(g) && g.txt === '10' && g.cap === 'min, 3 rounds' && (await ls(page)).tune.mins === 10 && await val(page, 'time') === '10 min', g);
  check('each notch flashes the lens', await page.locator('#hudLens.tick').count() === 1);
  await shot(page, 'h02-time-10');
  await sweep(page, b, 10, 220); await still(page); g = await geo(page);
  check('twist to the stop: 30 under the lens', g.txt === '30' && (await ls(page)).tune.mins === 30, [g.txt, g.cls]);
  await shot(page, 'h03-time-30');
  await page.mouse.up(); await run(page, 100);
  // a tap past the last stop: the knob bumps, and so does the tape
  b = await knobBox(page, 'time'); await page.mouse.move(b.x + b.width * .8, b.y + b.height * .5); await page.mouse.down(); await page.mouse.up(); await run(page, 30); g = await geo(page);
  check('a tap past the last stop nudges the tape against it', g.on && g.txt === '30' && /bump-hi/.test(g.cls) && (await ls(page)).tune.mins === 30, g.cls);
  await run(page, 400); g = await geo(page);
  check('it stays a moment after the finger lifts', g.on && !g.hidden && g.txt === '30');
  await run(page, 400); g = await geo(page);
  check('then it goes', !g.on);
  await run(page, 300); g = await geo(page);
  check('and is taken out of the page', g.hidden);
  // a quick tap on the left of the knob: one notch down
  b = await knobBox(page, 'time'); await page.mouse.move(b.x + b.width * .2, b.y + b.height * .5); await page.mouse.down(); await page.mouse.up(); await run(page, 30); await still(page); g = await geo(page);
  check('a tap on the knob shows where it landed', g.on && g.txt === '20' && (await ls(page)).tune.mins === 20, [g.on, g.txt]);
  await page.mouse.move(b.x + b.width * .2, b.y + b.height * .5); await page.mouse.down(); await page.mouse.up(); await run(page, 30); await still(page); g = await geo(page);
  check('tap again while it is up: it follows', g.on && g.txt === '15');
  await step(page, 'time', -1); await run(page, 30); await still(page); g = await geo(page);
  check('and it follows the minus button while it is still up', g.on && g.txt === '10');
  await run(page, 1100); g = await geo(page);
  check('gone again', g.hidden);
  // the other knob: its readout sits on the right, still inside the screen
  b = await press(page, 'intensity', .86); await still(page); g = await geo(page);
  check('intensity: all eleven levels, level 5 under the lens', placed(g) && g.items === '1|2|3|4|5|6|7|8|9|10|11' && g.txt === '5' && g.cap === 'of 11' && g.rest === -1, g);
  await sweep(page, b, 90, -130); await still(page); g = await geo(page);
  check('intensity: down to level 1 at the stop', g.txt === '1' && Math.abs((await ls(page)).intensity - .6) < 1e-9, [g.txt, g.cls]);
  await shot(page, 'h04-intensity-1');
  await page.mouse.up(); await run(page, 1100);
  // grab one knob straight after the other
  b = await press(page, 'time', .5); await page.mouse.up(); await run(page, 100);
  b = await press(page, 'intensity', .5); await still(page); g = await geo(page);
  check('from one knob straight to the other: the readout moves with the finger', placed(g) && g.items.split('|').length === 11, [g.left, g.knobX]);
  await page.mouse.up(); await run(page, 1100);
  await ctx.close();
}

// ---------- a Plus dial in its sheet, and leaving the sheet ----------
{
  const { page, ctx } = await open(URL, { state: base });
  await page.locator('.tile[data-open="focus"]').click(); await run(page, 200); await still(page);
  let b = await press(page, 'focus', .86); await still(page); let g = await geo(page);
  check('sheet knob: the readout shows words, above the sheet', placed(g) && g.word && g.items === 'Smolo’s pick|Full body|Upper body|All legs|Front legs|Back legs|Core|Back|Chest|Shoulders|Arms|Abs|Push|Pull' && g.txt === 'Smolo’s pick' && g.z > g.zScrim && !g.capShown, g);
  check('sheet knob: the lens is as wide as its word', g.lensW >= g.onW - 34 && g.lensW <= g.onW + 8, [g.lensW, g.onW]);
  await sweep(page, b, 90, 30); await still(page); g = await geo(page);
  check('sheet knob: twist on to the next word', g.txt === 'Full body' && (await ls(page)).tune.focus === 'full', g.txt);
  await shot(page, 'h05-focus-sheet');
  await page.mouse.up(); await run(page, 100);
  await page.keyboard.press('Escape'); await run(page, 30); g = await geo(page);
  check('closing the sheet takes the readout with it at once', !g.on);
  await run(page, 500);
  // a tap on the knob, then Start: the readout does not ride into the workout
  b = await knobBox(page, 'time'); await page.mouse.move(b.x + b.width * .8, b.y + b.height * .5); await page.mouse.down(); await page.mouse.up(); await run(page, 30);
  check('tap on the knob (readout up)', (await geo(page)).on);
  await page.locator('#todayBtn').click(); await run(page, 30); g = await geo(page);
  check('starting the workout drops it', !g.on && !(await page.locator('#session').isHidden()));
  await run(page, 400);
  check('and it is out of the page', (await geo(page)).hidden);
  await ctx.close();
}

// ---------- the feel dial at the end of a workout ----------
{
  const { page, ctx } = await open(URL, { state: base });
  await page.locator('#todayBtn').click(); await run(page, 200);
  const end = await playThrough(page);
  let b = await press(page, 'feel', .5); await still(page); let g = await geo(page);
  check('feel dial: its readout reads Just right', end === 'feelsave' && placed(g) && g.word && g.txt === 'Just right' && g.items === 'Too easy|A bit easy|Just right|A bit hard|Too hard', [end, g]);
  await shot(page, 'h06-feel');
  await page.mouse.up(); await run(page, 30); g = await geo(page);
  check('feel dial: a tap on its right side moves it on', g.txt === 'A bit hard' && await val(page, 'feel') === 'A bit hard', g.txt);
  await run(page, 1100);
  await ctx.close();
}

// ---------- a dial that is not in use, a locked dial ----------
{
  const st = Object.assign({}, base, { tune: { mins: 0, focus: 'auto', gear: 'none', style: 'stretch', seed: 0 } });
  const { page, ctx } = await open(URL, { state: st });
  await press(page, 'intensity', .5); let g = await geo(page);
  check('a dimmed dial shows no readout', g.hidden && /don’t use the intensity dial/.test(await page.locator('#toast').textContent()));
  await page.mouse.up(); await run(page, 100);
  await press(page, 'time', .5); g = await geo(page);
  check('while the time dial beside it still does', g.on && g.txt === '3');
  await page.mouse.up(); await run(page, 1100);
  await ctx.close();
}

// ---------- reduced motion, the dark theme, a small phone, a wide phone ----------
{
  const r = await open(URL, { state: base, reduced: true });
  let b = await press(r.page, 'time', .14); await still(r.page, 200); let g = await geo(r.page);
  const moves = await r.page.evaluate(() => getComputedStyle(document.getElementById('hud')).transitionProperty);
  check('reduced motion: the readout fades in where it belongs; nothing about it slides or springs (brand system)', placed(g) && g.opacity === 1 && moves === 'opacity', [g.opacity, moves]);
  await sweep(r.page, b, -90, -60); g = await geo(r.page);
  check('reduced motion: no nudge at the stop, no flash', !/bump/.test(g.cls) && await r.page.locator('#hudLens.tick').count() === 0, g.cls);
  await r.page.mouse.up(); await run(r.page, 760); await still(r.page, 200); g = await geo(r.page);
  check('reduced motion: and it leaves by fading out', !g.on && g.opacity === 0);
  await r.ctx.close();
  for (const [tag, o] of [['dark', { dark: true }], ['320 wide', { viewport: { width: 320, height: 568 } }], ['360 wide', { viewport: { width: 360, height: 640 } }], ['430 wide', { viewport: { width: 430, height: 932 } }]]) {
    const { page, ctx } = await open(URL, Object.assign({ state: base }, o));
    b = await press(page, 'time', .14); await sweep(page, b, -90, 50); await still(page); const g1 = await geo(page);
    await page.mouse.up(); await run(page, 1100);
    b = await press(page, 'intensity', .86); await sweep(page, b, 90, 30); await still(page); const g2 = await geo(page);
    check(tag + ': both readouts sit above their knobs, inside the screen', placed(g1) && placed(g2) && g1.txt === '5' && g2.txt === '6', [g1.left, g1.right, g1.top, g2.left, g2.right, g2.top, g1.txt, g2.txt]);
    await shot(page, 'h07-' + tag.replace(' ', '-'));
    await page.mouse.up(); await run(page, 1100);
    await page.locator('.tile[data-open="gear"]').click(); await run(page, 200); await still(page);
    b = await press(page, 'gear', .5); await still(page); const g3 = await geo(page);
    check(tag + ': a sheet readout fits too', placed(g3) && g3.txt === 'No equipment', [g3.left, g3.right, g3.top]);
    await page.mouse.up(); await run(page, 30);
    await ctx.close();
  }
}

// ---------- a desktop window: the app is a phone-sized panel, the readout stays inside it ----------
{
  const { page, ctx } = await open(URL, { state: base, viewport: { width: 1200, height: 900 } });
  const b = await press(page, 'time', .14); await still(page); const g = await geo(page);
  check('desktop: the readout stays inside the app panel', placed(g) && g.appL > 100, [g.left, g.appL, g.right, g.appR]);
  await shot(page, 'h08-desktop');
  await page.mouse.up(); await run(page, 1100);
  await ctx.close();
}

// ---------- fingers: touch events, and the iPhone switch surface forced on ----------
for (const q of ['', '?hd=1']) {
  const { page, ctx } = await open(URL + q, { state: base });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(p => ({ x: Math.round(p[0]), y: Math.round(p[1]), id: 1 })) });
  const b = await knobBox(page, 'intensity'), cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width * .36, at = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  await touch('touchStart', [at(-90)]); await run(page, 300); await still(page);
  let g = await geo(page);
  check('finger' + (q ? ', iPhone surface on' : '') + ': touching the knob shows the readout', placed(g) && g.txt === '5', g);
  for (let i = 1; i <= 20; i++) { await touch('touchMove', [at(-90 + 60 * i / 20)]); await run(page, 16); }
  await still(page); g = await geo(page);
  check('finger' + (q ? ', iPhone surface on' : '') + ': it follows the twist', g.on && g.txt === '7' && Math.abs((await ls(page)).intensity - 1.2) < 1e-9, g.txt);
  if (q) await shot(page, 'h09-finger-iphone-surface');
  await touch('touchEnd', []); await run(page, 1100); g = await geo(page);
  check('finger' + (q ? ', iPhone surface on' : '') + ': and leaves after the lift', g.hidden);
  await ctx.close();
}
check('no page errors', errors.length === 0, errors);
finish();
await browser.close();
