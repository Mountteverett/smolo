import { APP_URL, FONTSOURCE, OUT_DIR } from './where.mjs';
// The same app in the WebKit engine (what Safari and every iPhone browser use), sized as an iPhone.
import { webkit, devices } from 'playwright-core';
import fs from 'node:fs'; import path from 'node:path';
const PAGE = process.argv[2] || APP_URL;
const OUT = path.join(OUT_DIR, 'wk'); fs.mkdirSync(OUT, { recursive: true });
const b64 = p => fs.readFileSync(p).toString('base64');
const fdir = n => path.join(FONTSOURCE, n, 'files');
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
  if (!opts.intro) await ctx.addInitScript(() => { window.__smoloNoIntro = true; });   // since 0.15.0 the logo opens the app; these checks act at once
  await ctx.addInitScript(() => { window.__smoloNoLead = true; });   // 0.30.2: the workouts here open on the first move (the start screen is tested in lead.mjs)
  if (opts.state) await ctx.addInitScript(s => { try { if (!localStorage.getItem('smolo.progress.v1')) localStorage.setItem('smolo.progress.v1', JSON.stringify(s)); } catch (e) {} }, opts.state);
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
const ls = page => page.evaluate(() => JSON.parse(localStorage.getItem('smolo.progress.v1')));
// ---- 0.9.0 in WebKit: default rounds, a light day, and the music sheet ----
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 10, streak: 0, sessions: 0, seenDials: true, follow: false, prep: { warm: 30, cool: 0 }, lv: { push: 2, legs: 2, core: 2, cardio: 2 } };
const snap = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { stats: q('#rstats') ? q('#rstats').textContent : '', top: q('#sCount').textContent, eye: q('.eyebrow') ? q('.eyebrow').textContent : '', n: q('#doseN') ? q('#doseN').textContent : '', cue: q('.cue') ? q('.cue').textContent : '', acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join(',') }; });
const tap = async (page, a) => { await page.locator('#session [data-a="' + a + '"]').click(); await run(page, 120); };
const playRound = async page => { for (let g = 0; g < 80; g++) { const s = await snap(page); if (s.top === 'Checkpoint' || /feelsave|close/.test(s.acts)) return s; if (/stophold/.test(s.acts)) await tap(page, 'stophold'); else if (/savecount/.test(s.acts)) { await tap(page, 'plus5'); await tap(page, 'savecount'); } else if (/counted/.test(s.acts)) await tap(page, 'counted'); else if (/maxdone/.test(s.acts)) { await run(page, 9000); await tap(page, 'maxdone'); } else if (/\bdone\b/.test(s.acts)) await tap(page, 'done'); else if (/start/.test(s.acts)) { await tap(page, 'start'); await run(page, 3200 + (parseInt(s.n, 10) || 30) * 1000 + 300); } else if (/skiprest/.test(s.acts)) await tap(page, 'skiprest'); else await run(page, 300); } throw new Error('round never ended'); };
const today = page => page.evaluate(() => ({ sum: document.getElementById('tSum').textContent, note: document.getElementById('tNote').textContent }));
{
  const { ctx, page } = await open({ state: base });
  await ctx.route(/open\.spotify\.com|music\.apple\.com/, r => r.fulfill({ contentType: 'text/html', body: '<title>music app stand-in</title>ok' }));
  let t = await today(page);
  check('WebKit: Intermediate gets 2 rounds of 4 moves', /^2 rounds of 4 moves, \d+ min$/.test(t.sum) && t.note === 'Smolo’s pick for Intermediate. Turn Time to change it.', t);
  const b = await page.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(), s = r('#todayBtn'), m = r('#musicBtn'); return { above: m.bottom <= s.top, wide: m.width >= 80, fits: m.right <= 393 - 19 }; });
  check('WebKit: the playlist button sits above Start workout and fits', b.above && b.wide && b.fits, b);
  await page.locator('#musicBtn').click(); await run(page, 80);
  let m = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { why: s.querySelector('.mu-why').textContent, moods: [...s.querySelectorAll('.mood')].map(x => x.textContent + (x.getAttribute('aria-pressed') === 'true' ? '+' : '')).join(' '), hrefs: [...s.querySelectorAll('a[data-svc]')].map(a => a.href), scroll: s.scrollHeight - s.clientHeight, cut: [...s.querySelectorAll('.mood')].some(x => x.scrollWidth > x.clientWidth + 1) }; });
  check('WebKit: the music sheet shows the mood, four choices and two links', m.why === 'Upbeat fits a legs workout.' && m.moods === 'Calm Steady Upbeat+ Intense' && m.hrefs.length === 2 && /open\.spotify\.com\/playlist\/37i9dQZF1DX70RN3TfWWJh$/.test(m.hrefs[0]) && /music\.apple\.com\/us\/playlist\/pure-workout\/pl\.ad0ee1557e3e4feba314fd70f7982766$/.test(m.hrefs[1]) && !m.cut, m);
  await shot(page, 'W9-music');
  await page.locator('#scrim .mood[data-mood="calm"]').click(); await run(page, 60);
  const calm = await page.evaluate(() => [...document.querySelectorAll('#scrim a[data-svc]')].map(a => a.querySelector('.go-t span').textContent).join(' / '));
  check('WebKit: picking Calm re-points the links', calm === '“Yoga & Meditation” playlist / “Pure Yoga” playlist', calm);
  const [pop] = await Promise.all([ctx.waitForEvent('page'), page.locator('#scrim a[data-svc="spotify"]').click()]);
  await pop.waitForLoadState(); const u = pop.url(); await pop.close(); await run(page, 800);
  check('WebKit: a tap on Spotify opens the playlist address, remembers the app and closes the sheet', u === 'https://open.spotify.com/playlist/37i9dQZF1DX9uKNf5jGX6m' && (await ls(page)).music === 'spotify' && await page.evaluate(() => document.getElementById('scrim').hidden), u);
  await page.waitForTimeout(350);
  await page.locator('#todayBtn').click(); await run(page, 200);
  let s = await snap(page);
  check('WebKit: the workout opens on the warm-up of 9 steps', s.eye === 'Warm-up' && s.top === '1/9', s);
  s = await playRound(page);
  check('WebKit: a checkpoint after round 1', s.top === 'Checkpoint', s);
  await shot(page, 'W9-checkpoint');
  await tap(page, 'skiprest'); await playRound(page); await tap(page, 'feelsave');
  s = await snap(page); const st = await ls(page);
  check('WebKit: both rounds logged and the day marked hard', /^2 rounds$/.test(s.stats) && st.hard && st.hard.f === 'legs' && st.pebbles === 11, { stats: s.stats, hard: st.hard });
  await tap(page, 'close'); await run(page, 200);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 80);
  t = await today(page);
  check('WebKit: the next legs rung is a light day', /^5 moves, about \d+ min$/.test(t.sum) && t.note === 'Light day: one round, to recover from earlier today.', t);
  await page.locator('#musicBtn').click(); await run(page, 80);
  const why = await page.evaluate(() => document.querySelector('#scrim .mu-why').textContent + ' | ' + [...document.querySelectorAll('#scrim a[data-svc]')].map(a => a.dataset.svc).join());
  check('WebKit: and its music is steady, Spotify first', why === 'Steady fits a light day. | spotify,apple', why);
  await shot(page, 'W9-light-music');
  await ctx.close();
}
console.log(results.join('\n'));
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
console.log(results.filter(r => r.startsWith('PASS')).length + ' passed, ' + results.filter(r => r.startsWith('FAIL')).length + ' failed');
await browser.close();
