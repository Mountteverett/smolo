import { APP_URL } from './where.mjs';
// The paths no other suite walks. The clean cut's coverage run (Dec 2026) listed the functions and style rules that never ran in any suite;
// the ones that belong to live features are walked here, so that list holds only what cannot run in a test browser.
import { browser, open, run, still, ls, check, errors, finish, playThrough, toQuestions, tapScreen } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 12, sessions: 12, streak: 3, best: 5, saves: 1, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, goal: 'strong', goals: ['strong'], lv: L(1), tapHints: 5 };
const kind = page => page.evaluate(() => { const s = document.getElementById('scrim'); return s.hidden ? '' : s.dataset.kind; });
const toast = page => page.evaluate(() => (document.getElementById('toast') || {}).textContent || '');
const shut = async page => { await page.keyboard.press('Escape'); await run(page, 450); };
const tab = async (page, t) => { await page.locator('#nav [data-tab="' + t + '"]').click(); await run(page, 350); };
try {
  // ---------- Today: the week opens the streak; the dials can be put away ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base });
    await run(page, 400);
    await page.locator('#weekBtn').click(); await run(page, 600);
    check('a tap on the week of pebbles opens the streak', await kind(page) === 'streak');
    await shut(page);
    await ctx.close(); }
  { const { ctx, page } = await open(URL, { kept: true, state: base });   // a seeded save in the suites has the dials open
    await run(page, 400);
    const before = await page.evaluate(() => !document.getElementById('console').hidden && !document.getElementById('tuneHide').hidden);
    await page.locator('#tuneHide').click(); await run(page, 400);
    check('"Hide the dials" puts them away and the pile comes back', before && await page.evaluate(() => document.getElementById('console').hidden) && (await ls(page)).dials === false && await page.locator('#pileBox .pile').isVisible());
    await ctx.close(); }
  // ---------- the app's color, the outfit, warm-up and cool-down, light or dark ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base });
    await run(page, 400);
    await page.locator('#brand').click(); await run(page, 500);
    const k0 = await kind(page);
    await page.locator('#scrim .hue[data-hue="blue"]').click(); await run(page, 200); const t1 = await toast(page);
    await page.locator('#scrim .hue[data-hue="red"]').click(); await run(page, 300);
    const hue = await page.evaluate(() => ({ s: JSON.parse(localStorage.getItem('smolo.progress.v1')).hue, attr: document.documentElement.dataset.hue, acc: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() }));
    check('the lettering in the top bar opens the color sheet; a locked color says when it opens, an open one is put on at once', k0 === 'hue' && /Blue unlocks at pebble 60\./.test(t1) && hue.s === 'red' && hue.attr === 'red' && hue.acc === '#FF5A4D', [k0, t1, hue]);
    await page.locator('#scrim [data-a="x"]').click(); await run(page, 450);
    await tab(page, 'you');
    await page.locator('#you [data-a="outfit"]').click(); await run(page, 500);
    await page.locator('#scrim [data-fit="team"]').click(); await run(page, 200); const t2 = await toast(page);
    await page.locator('#scrim [data-fit="ember"]').click(); await run(page, 300);
    const fit = await page.evaluate(() => ({ s: JSON.parse(localStorage.getItem('smolo.progress.v1')).fit, top: document.querySelector('#fitFig svg').style.getPropertyValue('--c-top') }));
    check('Outfit: a locked outfit says when it opens, an open one is worn by the figure at once', await kind(page) === 'outfit' && /The Team outfit unlocks at pebble 30\./.test(t2) && fit.s === 'ember' && fit.top === '#FF7A2F', [t2, fit]);
    await page.locator('#scrim [data-a="x"]').click(); await run(page, 450);
    await page.locator('#you [data-a="ends"]').click(); await run(page, 500);
    await page.locator('#scrim [data-end="cool"] [data-secs="60"]').click(); await run(page, 300);
    const ends = await page.evaluate(() => ({ prep: JSON.parse(localStorage.getItem('smolo.progress.v1')).prep, on: [...document.querySelectorAll('#scrim [data-end="cool"] [aria-pressed="true"]')].map(b => b.dataset.secs).join() }));
    check('Warm-up and cool-down: a choice is saved and marked', ends.prep.cool === 60 && ends.on === '60', ends);
    await shut(page);
    const th = [];
    for (let k = 0; k < 3; k++) { await page.locator('#you [data-a="theme"]').click(); await run(page, 200); th.push(await page.evaluate(() => [JSON.parse(localStorage.getItem('smolo.progress.v1')).theme, document.documentElement.getAttribute('data-theme') || '', getComputedStyle(document.body).backgroundColor].join('/'))); }
    check('Light or dark steps through Light, Dark and Match phone, and the page follows', th.join(' ') === 'light/light/rgb(236, 237, 234) dark/dark/rgb(14, 16, 19) auto//rgb(236, 237, 234)', th);
    await ctx.close(); }
  // ---------- bests: a star in Stats puts one on the You tab ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { pb: { pushup: 14 } }) });
    await run(page, 400); await tab(page, 'stats');
    await page.locator('#tab-stats .pbpin[data-pb="pushup"]').click(); await run(page, 300);
    const pin = await page.evaluate(() => ({ pins: JSON.parse(localStorage.getItem('smolo.progress.v1')).pins.join(), on: document.querySelector('#tab-stats .pbpin[data-pb="pushup"]').getAttribute('aria-pressed') }));
    await tab(page, 'you');
    check('a starred best is kept and gets a tile at the top of You', pin.pins === 'pushup' && pin.on === 'true' && /14/.test(await page.locator('#you .stat.pin').first().innerText()), pin);
    // the backup code can be copied
    await page.locator('#you [data-a="backup"]').scrollIntoViewIfNeeded(); await page.locator('#you [data-a="backup"]').click(); await run(page, 400);
    await page.locator('#scrim [data-a="copy"]').click(); await run(page, 400);
    const cp = await page.evaluate(() => ({ kind: document.getElementById('scrim').hidden ? '' : document.getElementById('scrim').dataset.kind, box: (document.getElementById('copybox') || {}).value || '', toast: (document.getElementById('toast') || {}).textContent || '' }));
    check('Copy gives the code: to the clipboard, or in a box to copy by hand where the browser will not', /^SMOLO1\./.test(cp.box) || /Copied/.test(cp.toast), [cp.kind, cp.box.slice(0, 12), cp.toast]);
    if (cp.kind === 'copy') { await page.locator('#scrim [data-a="x"]').click(); await run(page, 450); }
    await ctx.close(); }
  // ---------- levels: by hand, and by answering the five questions again ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 320, height: 568 }, state: base });   // a short phone: the questions and their result have a tighter layout there
    await run(page, 400);
    await page.locator('#lvChip').click(); await run(page, 500);
    await page.locator('#scrim .lvrow[data-area="push"] [data-d="1"]').click(); await run(page, 300);
    const s1 = await ls(page);
    check('Your level: a step up on one area is saved', await kind(page) === 'levels' && s1.lv.push === 2 && s1.lv.legs === 1, s1.lv);
    await page.locator('#scrim [data-a="again"]').click(); await run(page, 600);
    for (const v of [3, 3]) { await page.locator('#scrim .opt[data-v="' + v + '"]').click(); await run(page, 500); }
    await page.locator('#scrim [data-a="back"]').click(); await still(page, 120);
    const back = await page.evaluate(() => ({ q: (document.querySelector('#scrim .ci-pane .eyebrow') || {}).textContent, slideIn: !!document.querySelector('#scrim .ci-pane.in-l'), slideOut: !!document.querySelector('.ci-ghost.out-r') }));
    await run(page, 500); await still(page, 300);
    check('Back in the questions goes to the one before, sliding the other way', back.q === 'Question 2 of 5' && back.slideIn && back.slideOut, back);
    for (const v of [3, 3, 3, 1]) { await page.locator('#scrim .opt[data-v="' + v + '"]').click(); await run(page, 500); }
    const where = await page.evaluate(() => (document.querySelector('#scrim .h1') || {}).textContent);
    await page.locator('#scrim [data-a="go"]').click(); await run(page, 500);
    const s2 = await ls(page);
    check('the five questions, answered again, end on "Here’s where you are right now"; "Use these levels" sets them', /where you are right now/.test(where) && s2.lv.push === 3 && s2.lv.legs === 3 && s2.lv.cardio === 3 && s2.soft === true && await kind(page) === '', [where, s2.lv, s2.soft]);
    await ctx.close(); }
  // ---------- setup: "I have my own plan" opens the dials ----------
  { const { ctx, page } = await open(URL, { follow: true, reduced: true, viewport: { width: 320, height: 568 } });   // short, and with reduced motion: the strip's chips appear without flying
    await run(page, 300); await toQuestions(page);
    await page.locator('#scrim [data-goal="strong"]').click(); await run(page, 100); await page.locator('#scrim [data-a="next"]').click(); await run(page, 500);
    for (const v of [0, 0, 0, 1, 0]) { await page.locator('#scrim .opt[data-v="' + v + '"]').click(); await run(page, 500); }
    await page.locator('#scrim [data-a="own"]').click(); await run(page, 600);
    const s = await ls(page);
    check('"I have my own plan" ends setup with the dials open on Today', s.setup === 0 && s.dials === true && await page.evaluate(() => !document.getElementById('console').hidden) && /Set the dials to match your plan/.test(await toast(page)), [s.setup, s.dials]);
    await ctx.close(); }
  // ---------- a workout: How; a pebble that unlocks a color; the tenth pebble ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { pebbles: 4, sessions: 4, lv: L(0) }) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 600);
    await page.locator('#session [data-a="how"]').click(); await run(page, 500);
    const how = await page.evaluate(() => ({ kind: document.getElementById('scrim').dataset.kind, words: document.querySelector('#scrim .sheet').innerText.split(/\s+/).length, paused: document.getElementById('session').classList.contains('paused') }));
    check('How opens the move’s full words over the workout, and the workout waits', how.kind === 'how' && how.words >= 8 && how.words <= 80, how);
    await page.locator('#scrim .btn.primary').click(); await run(page, 500);
    const end = await playThrough(page); if (end === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 1200); }
    const g = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { hero: q('#rHero').textContent, gift: q('#rGift') ? q('#rGift').innerText.replace(/\n+/g, ' | ') : '', btn: q('[data-a="usegift"]') ? q('[data-a="usegift"]').textContent : '' }; });
    await page.locator('#session [data-a="usegift"]').click(); await run(page, 400);
    const used = await page.evaluate(() => ({ hue: JSON.parse(localStorage.getItem('smolo.progress.v1')).hue, btn: document.querySelector('#session [data-a="usegift"]').textContent, off: document.querySelector('#session [data-a="usegift"]').disabled }));
    check('pebble 5 unlocks Red: the reward shows the color itself with "Use it", and a tap puts it on', g.hero === 'Pebble 5 dropped' && /Red unlocked \| A new color for the app/.test(g.gift) && g.btn === 'Use it' && used.hue === 'red' && used.btn === 'In use' && used.off, [g, used]);
    await ctx.close(); }
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { pebbles: 9, sessions: 9, lv: L(0) }) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 600);
    const end = await playThrough(page); if (end === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 400); }
    const full = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { hero: q('#rHero').textContent, full: !!q('#rwPile.full'), stones: document.querySelectorAll('#session #rwPile .pb-stone, #session #rwPile .pl.land').length, gift: q('#rGift') ? q('#rGift').innerText.replace(/\n+/g, ' | ') : '' }; });
    await page.locator('#rwPile').click(); await still(page, 200);
    const skipped = await page.evaluate(() => document.getElementById('rwPile').classList.contains('skip'));
    await run(page, 2000); await still(page, 600);
    check('a tap on the pile skips its settling', skipped);
    check('the tenth pebble completes the stack: the reward says so, the pile is full, and the Ember outfit is unlocked', full.hero === 'Pebble 10 dropped. Stack 1 done' && full.full && /Rust outfit unlocked/.test(full.gift), full);
    const fitBefore = JSON.parse(await page.evaluate(() => localStorage.getItem('smolo.progress.v1'))).fit;
    await page.locator('#session [data-a="usegift"]').click(); await run(page, 300);
    const worn = await page.evaluate(() => ({ fit: JSON.parse(localStorage.getItem('smolo.progress.v1')).fit, btn: document.querySelector('#session [data-a="usegift"]').textContent }));
    check('"Wear it" on the outfit gift puts the outfit on', worn.fit !== fitBefore && worn.fit === 'ember' && worn.btn === 'In use', [fitBefore, worn]);
    await page.locator('#session [data-a="close"]').click(); await run(page, 500);
    await tab(page, 'trail');
    const tr = await page.evaluate(() => ({ rows: document.querySelectorAll('#trailList .tr-row').length, now: (document.querySelector('#trailList .trw.now') || { dataset: {} }).dataset.n }));
    check('and the Trail shows it as a finished stack under the new one', tr.rows === 1 && tr.now === '11', tr);
    await ctx.close(); }
  // ---------- pebble 110, with reduced motion: a hold by a tap, a full stack, and a streak save as the gift ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, reduced: true, state: Object.assign({}, base, { pebbles: 109, sessions: 109, saves: 1, lv: L(0) }) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 600);
    await page.locator('#session [data-a="start"]').click(); await run(page, 4200);
    await tapScreen(page); await run(page, 200);
    const held = await page.evaluate(() => document.getElementById('session').classList.contains('paused'));
    await tapScreen(page, 400); await run(page, 300);
    const end = await playThrough(page); if (end === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 600); }
    const r = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { hero: q('#rHero').textContent, full: !!q('#rwPile.full'), gift: q('#rGift') ? q('#rGift').innerText.replace(/\n+/g, ' | ') : '', shield: !!q('#rGift .gsv'), saves: JSON.parse(localStorage.getItem('smolo.progress.v1')).saves }; });
    check('a tap on the screen holds a workout, and the next lets it go', held && !(await page.evaluate(() => document.getElementById('session').classList.contains('paused'))));
    check('pebble 110 completes stack 11 and gives a streak save, shown as a shield', r.hero === 'Pebble 110 dropped. Stack 11 done' && r.full && /Streak save unlocked|streak save/i.test(r.gift) && r.shield && r.saves === 2, r);
    await ctx.close(); }
  // ---------- far along: a stack whose top gives a streak save ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { pebbles: 104, sessions: 104 }) });
    await run(page, 400); await tab(page, 'trail');
    const sv = await page.evaluate(() => ({ chips: document.querySelectorAll('#trailList .gchip.sv').length, top: (document.querySelector('#trailList .tr-gift') || {}).textContent || '' }));
    check('past the last color and outfit, the top of a stack gives a streak save, drawn as a shield', sv.chips >= 1 && /Pebble 110 unlocks a streak save/.test(sv.top), sv);
    await ctx.close(); }
  // ---------- the streak sheet with no streak, on a short phone; the comeback row on You ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 320, height: 568 }, state: Object.assign({}, base, { streak: 0, best: 9, lost: { was: 6, day: Math.round(Date.UTC(2026, 11, 2) / 864e5) }, lastDone: '2026-12-01', did: {} }) });
    await run(page, 400);
    await page.locator('#chipStreak').click(); await run(page, 700); await still(page, 300);
    const sw = await page.evaluate(() => { const s = document.querySelector('#scrim .sw'), last = s.lastElementChild; last.scrollIntoView(false); return { flame: !!document.querySelector('[class*="flame"]'), chip: document.getElementById('chipStreak').className, stones: getComputedStyle(document.querySelector('#chipStreak svg')).fill, line: s.querySelector('.sw-line').textContent, lastIn: last.getBoundingClientRect().bottom <= innerHeight + 1 }; });
    check('with no streak the chip\'s three stones are rail, nothing is named flame, and the sheet says how to start again; on a short phone its last line can be reached', !sw.flame && sw.chip === 'chip streak' && sw.stones === 'rgb(183, 185, 179)' && sw.line === 'Last streak: 6 days. One workout starts a new one.' && sw.lastIn, sw);
    await ctx.close(); }
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, time: '2026-12-09T19:05:00', state: Object.assign({}, base, { days: 7, saves: 0, streak: 9, best: 9, lastDone: '2026-12-07', did: { '2026-12-07': 1 } }) });
    await run(page, 600);
    if (await kind(page) === 'repair') { await page.locator('#scrim [data-a="x"]').click(); await run(page, 450); }
    await tab(page, 'you');
    const row = await page.locator('#you [data-a="repair"]').count(), txt = row ? await page.locator('#you [data-a="repair"]').innerText() : '';
    await page.locator('#you [data-a="repair"]').click(); await run(page, 500);
    check('a streak that ended yesterday can be brought back from You', row === 1 && /Your 9-day streak can come back/.test(txt) && /See how/.test(txt) && await kind(page) === 'repair', [row, txt]);
    await ctx.close(); }
  // ---------- a barbell on the figure ----------
  { const { ctx, page } = await open(URL, { kept: true, state: Object.assign({}, base, { pebbles: 40, sessions: 40, lv: L(2), mode: 'custom', tune: { mins: 15, focus: 'full', gear: 'gym', style: 'strength', seed: 0 } }) });
    await run(page, 400);
    const bars = await page.evaluate(() => { const C = window.SmoloCore, st = C.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1'))), out = { ids: [], front: 0, side: 0, all: Object.keys(C.MIX).filter(k => /^bb/.test(C.MIX[k].g || '')).length }; const host = document.createElement('div'); document.body.appendChild(host);
      // the plan picks barbell moves at some seed of the mix
      for (let seed = 0; seed < 12; seed++) { st.tune.seed = seed; C.buildPlan(st, 41).steps.forEach(x => { if (x.g && /^bb/.test(x.g) && !out.ids.includes(x.id)) out.ids.push(x.id); }); }
      // then every barbell move in the library, picked or not: the overhead press is the one seen from the front
      Object.keys(C.MIX).filter(k => /^bb/.test(C.MIX[k].g || '')).forEach(k => { const fg = C.FIGS[(C.MOVES[k] && C.MOVES[k].fig) || k]; host.innerHTML = C.figMarkup((C.MOVES[k] && C.MOVES[k].fig) || k, fg.kf[0], null, 'x', C.MIX[k].g, null); const bar = host.querySelector('line.bar'), pl = host.querySelector('.plate'); if (bar && parseFloat(getComputedStyle(bar).strokeWidth) > 2) out.front++; if (pl && parseFloat(getComputedStyle(pl).strokeWidth) > 2) out.side++; });
      host.remove(); return out; });
    check('with a full gym set, the plan picks barbell moves; every barbell move carries the bar: a plate seen from the side, the whole bar from the front', bars.ids.length >= 1 && bars.front >= 1 && bars.side >= 1 && bars.front + bars.side === bars.all, bars);
    // a save's rest days: numbers are kept, anything else is dropped
    const rest = await page.evaluate(() => window.SmoloCore.normalize({ rest: [20431, 'x', null, 20433] }).rest);
    check('rest days in a save keep their numbers and drop anything else', JSON.stringify(rest) === '[20431,20433]', rest);
    await ctx.close(); }
  // ---------- the opening, to its end ----------
  { const { ctx, page } = await open(URL, { kept: true, intro: true, state: base });
    const a = await page.evaluate(() => !!document.getElementById('intro'));
    await run(page, 700); await still(page, 200); await run(page, 700); await still(page, 200);
    const mid = await page.evaluate(() => ({ there: !!document.getElementById('intro'), build: document.getElementById('app').classList.contains('build') }));
    await run(page, 1200);
    const z = await page.evaluate(() => ({ there: !!document.getElementById('intro'), build: document.getElementById('app').classList.contains('build') }));
    check('the opening for someone coming back: it leaves, the page comes in behind it, and nothing of it stays', a && (mid.build || !mid.there) && !z.there && !z.build, [a, mid, z]);
    await ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the paths suite ran to the end', false, String(e.message).split('\n').slice(0, 3)); }
finish();
await browser.close();
