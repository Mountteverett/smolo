// The same app in the WebKit engine (what Safari and every iPhone browser use), sized as an iPhone.
import { webkit, devices } from 'playwright-core';
import fs from 'node:fs'; import path from 'node:path';
const PAGE = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const OUT = '/home/claude/rungtest/wk'; fs.mkdirSync(OUT, { recursive: true });
const b64 = p => fs.readFileSync(p).toString('base64');
const fdir = n => path.join('/home/claude/rungtest/node_modules/@fontsource', n, 'files');
const face = (fam, w, file) => `@font-face{font-family:"${fam}";font-style:normal;font-weight:${w};src:url(data:font/woff2;base64,${b64(file)}) format("woff2")}`;
const cssBig = [700, 900].map(w => face('Big Shoulders Display', w, path.join(fdir('big-shoulders-display'), `big-shoulders-display-latin-${w}-normal.woff2`))).join('\n');
const cssBarlow = [400, 500, 600, 700].map(w => face('Barlow', w, path.join(fdir('barlow'), `barlow-latin-${w}-normal.woff2`))).join('\n');
const results = [], errors = [];
const check = (name, ok, extra) => { results.push((ok ? 'PASS ' : 'FAIL ') + name + (ok || extra === undefined ? '' : '  -> ' + JSON.stringify(extra))); return ok; };
const browser = await webkit.launch();
async function open(opts = {}) {
  const ctx = await browser.newContext(Object.assign({}, devices['iPhone 15'], { colorScheme: opts.dark ? 'dark' : 'light' }));
  await ctx.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: r.request().url().includes('Big+Shoulders') ? cssBig : cssBarlow }));
  await ctx.route(/fonts\.gstatic\.com/, r => r.abort());
  if (!opts.intro) await ctx.addInitScript(() => { window.__rungNoIntro = true; });   // since 0.15.0 the logo opens the app; these checks act at once
  if (opts.state) await ctx.addInitScript(s => { try { if (!localStorage.getItem('rung.progress.v1')) localStorage.setItem('rung.progress.v1', JSON.stringify(s)); } catch (e) {} }, opts.state);
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.clock.install({ time: new Date('2026-12-07T19:05:00') });
  await page.clock.pauseAt(new Date('2026-12-07T19:05:01'));
  await page.goto(PAGE + (opts.query || '')); await page.evaluate(() => document.fonts.ready); await page.clock.runFor(60);
  return { ctx, page };
}
const run = (page, ms) => page.clock.runFor(ms);
const shot = async (page, n) => { await page.waitForTimeout(420); await page.screenshot({ path: path.join(OUT, n + '.png') }); };
const ls = page => page.evaluate(() => JSON.parse(localStorage.getItem('rung.progress.v1')));
const val = (page, dial) => page.locator('.dial[data-dial="' + dial + '"] .knob').getAttribute('aria-valuetext');
const sw = (page, sel) => page.locator(sel + ' input').evaluate(e => e.checked);
try {
  const { ctx, page } = await open();
  check('webkit: placement sheet on first open', (await page.locator('#scrim').getAttribute('data-kind')) === 'placement');
  await shot(page, '01-first');
  check('webkit: first open starts with the climber, six to pick from', await page.locator('#scrim .charcard svg').count() === 6);
  await page.locator('#scrim .charcard[data-c="kit"]').tap(); await run(page, 60);
  await page.locator('#scrim [data-goal="feel"]').tap(); await run(page, 60); await page.locator('#scrim [data-a="next"]').tap(); await run(page, 60);
  check('webkit: the pick is kept and shows in the top bar', (await ls(page)).char === 'kit' && (await page.locator('#buddy').getAttribute('aria-label')) === 'Your partner: Kit. Open the You tab' && await page.locator('#buddy svg').count() === 1);
  for (const a of [0, 0, 0, 1, 0]) { await page.locator('#scrim .opt[data-v="' + a + '"]').tap(); await run(page, 60); }
  await page.locator('#scrim [data-a="next"]').tap(); await run(page, 60); await page.locator('#scrim [data-a="later"]').tap(); await run(page, 60);
  { const card = await page.locator('#todayCard').isVisible(), hid = !(await page.locator('#console').isVisible()); await page.locator('#modeBtn').tap(); await run(page, 150); await page.locator('#tuneRow').tap(); await run(page, 200);
    check('webkit: a newcomer sees the card with the climber, and Adjust brings the dials', card && hid && await page.locator('#console').isVisible() && !(await page.locator('#todayCard').isVisible())); }
  check('webkit: Today with both dials', await val(page, 'time') === '4 min' && await val(page, 'intensity') === '5 of 11');   // a new climber's three minutes plus the short cool-down
  console.log('switch control known to this WebKit build:', await page.evaluate(() => 'switch' in HTMLInputElement.prototype));
  await shot(page, '02-today');
  // the plus button: a finger tap lands on the label, which flips the unseen switch (the thing an iPhone ticks for) and steps the dial once
  const plus = '.tap[data-for="time"][data-step="1"] .hx';
  const before = await sw(page, plus);
  await page.locator(plus).tap(); await run(page, 60);
  check('webkit: tap on plus steps once', (await ls(page)).tune.mins === 5, (await ls(page)).tune.mins);
  check('webkit: the same tap flipped the switch under the label', (await sw(page, plus)) !== before);
  { const kb0 = await page.locator('.dial[data-dial="time"] .knob').boundingBox(); await page.touchscreen.tap(kb0.x + kb0.width * .8, kb0.y + kb0.height / 2); await run(page, 60); }
  check('webkit: tap on the right of the knob steps once', (await ls(page)).tune.mins === 10, (await ls(page)).tune.mins);
  // twist with a held pointer
  const kb = await page.locator('.dial[data-dial="intensity"] .knob').boundingBox(), cx = kb.x + kb.width / 2, cy = kb.y + kb.height / 2, r = kb.width * .36;
  const at = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  let p = at(-90); await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let i = 1; i <= 15; i++) { p = at(-90 + 60 * i / 15); await page.mouse.move(p[0], p[1]); }
  await run(page, 30); await page.waitForTimeout(900);
  const hud = await page.evaluate(() => { const h = document.getElementById('hud'), on = h.querySelector('.hud-i.on'), r = h.getBoundingClientRect(), k = document.querySelector('.knob.held').getBoundingClientRect(), o = on ? on.getBoundingClientRect() : null; return { on: h.classList.contains('on') && !h.hidden, txt: on && on.textContent, above: r.bottom <= k.top - 8, inside: r.left >= 8 && r.right <= innerWidth - 8, dx: o ? Math.abs(o.left + o.width / 2 - (k.left + k.width / 2)) : 99, cap: document.getElementById('hudCap').textContent }; });
  check('webkit: while the knob is held, the readout above it shows the level', hud.on && hud.txt === '7' && hud.above && hud.inside && hud.dx <= 1.5 && hud.cap === 'of 11', hud);
  await page.screenshot({ path: path.join(OUT, '03b-readout.png') });
  await page.mouse.up(); await run(page, 60);
  check('webkit: the readout stays a moment, then leaves', await page.evaluate(() => document.getElementById('hud').classList.contains('on')) && (await run(page, 1100), await page.evaluate(() => document.getElementById('hud').hidden)));
  check('webkit: twist turns intensity up two notches', await val(page, 'intensity') === '7 of 11', await val(page, 'intensity'));
  await shot(page, '03-today-tuned');
  await page.locator('.tile[data-open="focus"]').tap(); await run(page, 100);
  check('webkit: body part sheet opens', (await page.locator('#scrim').getAttribute('data-kind')) === 'dial' && await page.locator('#scrim .optchip').count() === 14);
  await page.locator('.tap[data-for="focus"][data-set="3"] .hx').tap(); await run(page, 60);
  check('webkit: chip picks legs once', (await ls(page)).tune.focus === 'legs' && await val(page, 'focus') === 'All legs');
  await shot(page, '04-dial-sheet');
  await page.locator('#scrim [data-a="x"]').tap(); await run(page, 400);
  check('webkit: sheet closes and its copy is cleaned up', await page.locator('#scrim').isHidden() && await page.locator('.scrim.out').count() === 0);
  await page.locator('#mixBtn').tap(); await run(page, 100); await shot(page, '05-moves');
  await page.locator('#tStart').tap(); await run(page, 300);
  check('webkit: session opens', !(await page.locator('#session').isHidden()));
  await run(page, 600); await shot(page, '06-move');
  // This run keeps the default: the app counts the reps and starts each move after the first by itself.
  const seen = { done: 0, starts: 0, paced: 0, moods: new Set(), chars: new Set() };
  for (let g = 0; g < 900; g++) {
    const a = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); for (const a of ['feelsave', 'close', 'done', 'start', 'skiprest']) if (q('[data-a="' + a + '"]')) return a; return q('[data-a="skip"]') ? 'running' : 'wait'; });
    if (a === 'feelsave' || a === 'close') break;
    const fig = await page.evaluate(() => { const f = document.querySelector('#session .stage svg'); return f ? [f.dataset.mood, f.dataset.char, !!document.querySelector('#session #paceTxt')] : null; });
    if (fig) { seen.moods.add(fig[0]); seen.chars.add(fig[1]); if (fig[2]) seen.paced++; }
    if ((await page.locator('#sCount').textContent()) === 'Checkpoint') seen.cp = (seen.cp || 0) + 1;
    if (a === 'done') { seen.done++; await run(page, 3000); await page.locator('#session [data-a="done"]').tap(); }
    else if (a === 'start') { seen.starts++; await page.locator('#session [data-a="start"]').tap(); await run(page, 3300); }
    else if (a === 'skiprest') { await run(page, 10500); }   // let the rest run out: the next move must start by itself
    else if (a === 'running') await run(page, 1000);
    else await run(page, 300);
    await run(page, 50);
  }
  check('webkit: one tap starts the rung, then every move starts and counts by itself', seen.starts === 1 && seen.done === 0 && seen.paced > 0, seen);
  check('webkit: this workout is a circuit, and its checkpoints came up on the way', (await page.evaluate(() => document.querySelectorAll('#sSegs i.rs').length)) >= 2 && seen.cp > 0, { cp: seen.cp });
  check('webkit: the climber is the one picked, and tires as the rung goes on', seen.chars.size === 1 && seen.chars.has('kit') && seen.moods.has('0') && seen.moods.has('2'), { chars: [...seen.chars], moods: [...seen.moods] });
  check('webkit: the workout reaches the last question', await page.locator('#session [data-a="feelsave"]').count() === 1);
  await page.locator('.tap[data-for="feel"][data-step="1"] .hx').tap(); await run(page, 60);
  check('webkit: Harder moves the feel dial', await val(page, 'feel') === 'A bit hard');
  await shot(page, '07-feel');
  await page.locator('#session [data-a="feelsave"]').tap(); await run(page, 1200); await shot(page, '08-reward');
  await page.locator('#session [data-a="close"]').tap(); await run(page, 200);
  check('webkit: back on Today with the rung climbed', !(await page.locator('#tab-today').isHidden()) && (await ls(page)).rung === 1);
  await shot(page, '09-ladder');
  await page.locator('#nav [data-tab="league"]').tap(); await run(page, 100); await shot(page, '10-league');
  await page.locator('#nav [data-tab="you"]').tap(); await run(page, 100); await shot(page, '11-you');
  await ctx.close();
  // the switch surface forced on: touches that land on it must still reach the knob
  const PAGE0 = PAGE;
  {
    const f = await open({ state: { placed: true, intensity: 1, rung: 6, seenPlans: true, seenDials: true, prep: { warm: 30, cool: 0 } }, query: '?hd=1' });
    check('webkit, surface forced on: both knobs are covered', await f.page.locator('#dialsMain .knob .hd input').count() === 2);
    const kb1 = await f.page.locator('.dial[data-dial="time"] .knob').boundingBox();
    await f.page.touchscreen.tap(kb1.x + kb1.width * .8, kb1.y + kb1.height / 2); await run(f.page, 60);
    check('webkit, surface forced on: a tap on the knob steps once and flips the switch', (await ls(f.page)).tune.mins === 5 && await f.page.locator('.dial[data-dial="time"] .hd input').evaluate(e => e.checked) === true, (await ls(f.page)).tune.mins);
    await run(f.page, 600);
    await f.page.touchscreen.tap(kb1.x + kb1.width * .2, kb1.y + kb1.height / 2); await run(f.page, 600);
    check('webkit, surface forced on: and back down', (await ls(f.page)).tune.mins === 0);
    await f.ctx.close();
  }
  const d = await open({ dark: true, state: { placed: true, rung: 6, xp: 420, streak: 3, best: 5, saves: 1, lastDone: '2026-12-06', sessions: 6, seenPlans: true, seenDials: true, prep: { warm: 30, cool: 0 } } });
  await run(d.page, 300); await shot(d.page, '12-dark-today');
  await d.page.locator('#nav [data-tab="ladder"]').tap(); await run(d.page, 200); await shot(d.page, '13-dark-ladder');
  await d.ctx.close();
} catch (e) { results.push('ERR ' + e.message.split('\n').slice(0, 4).join(' | ')); }
console.log(results.join('\n')); console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
await browser.close();
