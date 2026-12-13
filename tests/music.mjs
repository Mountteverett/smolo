import { APP_URL, OUT_DIR } from './where.mjs';
import path from 'node:path';
// Music (0.9.0): a mood matched to the workout and a link to a playlist in that mood in the climber's own Spotify or Apple Music.
import { browser, open, check, finish, run, ls, shot as rawShot, still, errors } from './lib6.mjs';
import fs from 'node:fs';
const URL = process.argv[2] || APP_URL;
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const stub = ctx => ctx.route(/open\.spotify\.com|music\.apple\.com/, r => r.fulfill({ contentType: 'text/html', body: '<title>music app stand-in</title>ok' }));
const sheet = page => page.evaluate(() => { const sc = document.getElementById('scrim'), s = sc.querySelector('.sheet'); if (sc.hidden || !s) return { open: false };
  return { open: true, kind: sc.dataset.kind, h1: s.querySelector('.h1') ? s.querySelector('.h1').textContent : '', why: s.querySelector('.mu-why') ? s.querySelector('.mu-why').textContent : '',
    moods: [...s.querySelectorAll('.mood')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '+' : '') + (b.classList.contains('match') ? '*' : '')).join(' '),
    links: [...s.querySelectorAll('a[data-svc]')].map(a => ({ svc: a.dataset.svc, href: a.getAttribute('href'), name: a.querySelector('b').textContent, line: a.querySelector('.go-t span').textContent, target: a.getAttribute('target'), rel: a.getAttribute('rel') })),
    scroll: s.scrollHeight - s.clientHeight, wide: s.scrollWidth - s.clientWidth, done: s.querySelector('[data-a="x"]') ? s.querySelector('[data-a="x"]').className : '' }; });
const openMusic = async page => { await page.locator('#musicBtn').click(); await run(page, 80); return sheet(page); };
// The table as it was checked against each service on 2026-12-08: id, then the playlist's name.
const TABLE = {
  spotify: { calm: ['37i9dQZF1DX9uKNf5jGX6m', 'Yoga & Meditation'], steady: ['37i9dQZF1DX3rxVfibe1L0', 'Mood Booster'], upbeat: ['37i9dQZF1DX70RN3TfWWJh', 'Workout'], allout: ['37i9dQZF1DX76Wlfdnj7AP', 'Beast Mode'] },
  apple: { calm: ['pure-yoga/pl.6e7eb6c06bcd40ec982e24d6af0cd59a', 'Pure Yoga'], steady: ['vinyasa-chill/pl.2469480458cb477dbaafe1182ac650b2', 'Vinyasa Chill'], upbeat: ['pure-workout/pl.ad0ee1557e3e4feba314fd70f7982766', 'Pure Workout'], allout: ['latest-hiits/pl.b547405d127e46c0b3c3bf511b30314b', 'Latest HIITs'] }
};

// ---------- the rules ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => {
    const C = window.SmoloCore, T = 1000, lvs = n => ({ push: n, legs: n, core: n, cardio: n });
    const fit = (rung, lv, I, more) => { const st = C.normalize(Object.assign({ v: 2, mode: 'custom', placed: true, intensity: I, pebbles: rung - 1, lv: lvs(lv) }, more || {})), p = C.buildPlan(st, rung, T); return C.moodFor(p, C.WRITTEN[rung - 1], I).join('|'); };
    const urls = []; for (const k in C.MUSIC) for (const m in C.MUSIC[k].lists) urls.push(C.MUSIC[k].url + C.MUSIC[k].lists[m][0]);
    // every default workout gets one of the four moods
    const tally = {}; let bad = 0;
    for (let rung = 1; rung <= 20; rung++) for (const lv of [0, 1, 2, 3]) for (const I of C.LEVELS) { const m = fit(rung, lv, I).split('|')[0]; tally[m] = (tally[m] || 0) + 1; if (!C.MOODS.some(x => x[0] === m)) bad++; }
    return { moods: C.MOODS.map(m => m.join(':')).join(' '), table: JSON.stringify({ spotify: C.MUSIC.spotify.lists, apple: C.MUSIC.apple.lists }), urls, tally, bad,
      legs: fit(11, 2, 1), upper: fit(1, 0, 1, { tune: { focus: 'upper', mins: 10 } }), stretch: fit(1, 0, 1, { tune: { style: 'stretch', mins: 10 } }), check: fit(5, 2, 1.6), light: fit(11, 2, 1, { hard: { d: T, f: 'legs' } }),
      low: [fit(11, 2, .6), fit(11, 2, .8), fit(11, 2, .9)], high: [fit(11, 2, 1.3), fit(11, 2, 1.4), fit(16, 1, 1.6)], long: fit(1, 0, 1, { tune: { mins: 20 } }), longLow: fit(1, 0, .7, { tune: { mins: 30 } }), core: [fit(16, 1, 1), fit(2, 0, 1)], full: fit(1, 0, 1), adv: fit(14, 3, 1) };
  });
  check('rules: four moods, calm to intense (0.25.4: the strongest was named "All out", which is now the set and nothing else)', r.moods === 'calm:Calm steady:Steady upbeat:Upbeat allout:Intense', r.moods);
  check('rules: the playlist table is exactly the one that was checked against each service', r.table === JSON.stringify(TABLE), r.table);
  check('rules: eight different links, each a well-formed playlist address', new Set(r.urls).size === 8 && r.urls.filter(u => /^https:\/\/open\.spotify\.com\/playlist\/[0-9A-Za-z]{22}$/.test(u)).length === 4 && r.urls.filter(u => /^https:\/\/music\.apple\.com\/us\/playlist\/[a-z-]+\/pl\.[0-9a-f]{32}$/.test(u)).length === 4, r.urls);
  check('rules: an ordinary strength day is upbeat, and says what it is', r.legs === 'upbeat|a legs workout|default' && r.full === 'upbeat|a full body workout|default' && r.upper === 'upbeat|an upper body workout|default', [r.legs, r.full, r.upper]);
  check('rules: a stretch is calm, top intensity is all out, a light day is steady', r.stretch === 'calm|a stretch|stretch' && r.check === 'allout|intensity 11|high_intensity' && r.light === 'steady|a light day|light_day', [r.stretch, r.check, r.light]);
  check('rules: intensity 1 to 3 is steady, 9 to 11 is all out', r.low.join(';') === 'steady|low intensity|low_intensity;steady|low intensity|low_intensity;upbeat|a legs workout|default' && r.high.join(';') === 'upbeat|a legs workout|default;allout|intensity 9|high_intensity;allout|intensity 11|high_intensity', [r.low, r.high]);
  check('rules: 15 minutes and up is all out unless intensity is low; core days are steady', r.long === 'allout|a 20-minute workout|long' && r.longLow === 'steady|low intensity|low_intensity' && r.core.join(';') === 'steady|slow, controlled core work|core;steady|slow, controlled core work|core' && /^allout\|a \d+-minute workout\|long$/.test(r.adv), [r.long, r.longLow, r.core, r.adv]);
  check('rules: every default workout has a mood (' + JSON.stringify(r.tally) + ')', r.bad === 0 && Object.keys(r.tally).length === 3, r.tally);
  await ctx.close();
}

// ---------- the button and the sheet ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { pebbles: 10, lv: L(2) }), setup: async c => { await stub(c); await c.addInitScript(() => { try { Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' }, configurable: true }); } catch (e) {} }); } });
  const b = await page.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(), s = r('#todayBtn'), m = r('#musicBtn'); return { sT: s.top, mT: m.top, sH: s.height, mH: m.height, mW: m.width, gap: m.left - s.right, right: m.right, appW: document.getElementById('app').offsetWidth, label: document.getElementById('musicBtn').getAttribute('aria-label'), startW: s.width }; });
  check('Today: the playlist button sits with Adjust and Moves, above Start workout', b.mT + b.mH <= b.sT && b.mW >= 80 && b.right <= b.appW - 13 && b.startW > 250 && b.label === 'Music for this workout', b);
  let s = await openMusic(page);
  check('it opens "Music for this workout" with the mood and the reason', s.open && s.kind === 'music' && s.h1 === 'Music for this workout' && s.why === 'Upbeat fits a legs workout.', s);
  check('four moods; the match is marked and chosen', s.moods === 'Calm Steady Upbeat+* Intense', s.moods);
  check('two links: Spotify and Apple Music, each to the upbeat playlist, named', s.links.length === 2 && s.links[0].svc === 'spotify' && s.links[0].href === 'https://open.spotify.com/playlist/' + TABLE.spotify.upbeat[0] && s.links[0].line === '“Workout” playlist' && s.links[1].svc === 'apple' && s.links[1].href === 'https://music.apple.com/us/playlist/' + TABLE.apple.upbeat[0] && s.links[1].line === '“Pure Workout” playlist', s.links);
  check('a link opens a new tab; Done is the quiet button at the foot of the screen; nothing is wider than the screen (0.25.0: music is its own screen)', s.links.every(l => l.target === '_blank' && l.rel === 'noopener') && s.done === 'btn wide mu-done' && s.wide === 0, s);
  await shot(page, 'M01-sheet');
  const before = await page.evaluate(() => [navigator.audioSession.type, window.SmoloCore.sfxLog().length]);
  await page.locator('#scrim .mood[data-mood="allout"]').click(); await run(page, 60);
  s = await sheet(page);
  const after = await page.evaluate(() => [navigator.audioSession.type, window.SmoloCore.sfxLog().slice(-1)[0]]);
  check('picking Intense moves the choice, keeps the mark on the match, and re-points both links', s.moods === 'Calm Steady Upbeat* Intense+' && s.links[0].href.endsWith(TABLE.spotify.allout[0]) && s.links[0].line === '“Beast Mode” playlist' && s.links[1].href.endsWith(TABLE.apple.allout[0]) && s.links[1].line === '“Latest HIITs” playlist' && s.why === 'Upbeat fits a legs workout.', s);
  check('the pick is silent (brand system: picks make no sound), and Smolo’s sounds are declared ambient so they mix with a music app', after[1] !== 'tick' && after[1] !== 'notch' && before[0] === 'auto' && after[0] === 'ambient', [before, after]);
  await page.locator('#scrim .mood[data-mood="upbeat"]').click(); await run(page, 60);
  const [pop] = await Promise.all([ctx.waitForEvent('page'), page.locator('#scrim a[data-svc="apple"]').click()]);
  await pop.waitForLoadState();
  const popUrl = pop.url(); await pop.close();
  let st = await ls(page);
  check('tapping Apple Music opens its playlist in a new tab and remembers the app', popUrl === 'https://music.apple.com/us/playlist/' + TABLE.apple.upbeat[0] && st.music === 'apple', { popUrl, music: st.music });
  s = await sheet(page);
  const stillOpen = s.open; await run(page, 700); s = await sheet(page);
  check('the sheet gets out of the way just after', stillOpen && !s.open, { stillOpen, s });
  await still(page);
  s = await openMusic(page);
  check('next time the app used last is listed first', s.links.map(l => l.svc).join() === 'apple,spotify', s.links.map(l => l.svc));
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 60);
  check('Done closes it', !(await sheet(page)).open);
  await still(page);
  // not while a workout is on
  await page.locator('#todayBtn').click(); await run(page, 200);
  const inSession = await page.evaluate(() => !document.getElementById('session').hidden && document.getElementById('scrim').hidden);
  check('a workout starts as before with the button beside it', inSession);
  await ctx.close();
}

// ---------- other workouts, other moods ----------
{
  const cases = [
    ['a stretch', Object.assign({}, base, { pebbles: 2, tune: { style: 'stretch', mins: 10 } }), 'Calm fits a stretch.', 'calm'],
    ['a bonus rung', Object.assign({}, base, { pebbles: 4 }), 'Upbeat fits a full body workout.', 'upbeat'],
    ['a light day', Object.assign({}, base, { pebbles: 11, lv: L(2), hard: { d: 20794, f: 'legs' } }), null, 'steady'],
    ['a core day', Object.assign({}, base, { pebbles: 15 }), 'Steady fits slow, controlled core work.', 'steady'],
    ['the top of the ladder', Object.assign({}, base, { pebbles: 20 }), null, null]
  ];
  for (const [name, state, why, mood] of cases) {
    const { page, ctx } = await open(URL, { state, setup: stub });
    if (name === 'a light day') { const dn = await page.evaluate(() => window.SmoloCore.dayNum(window.SmoloCore.ymd(new Date()))); await ctx.close(); const again = await open(URL, { state: Object.assign({}, state, { hard: { d: dn, f: 'legs' } }), setup: stub }); const s = await openMusic(again.page); check('a light day: "Steady fits a light day."', s.why === 'Steady fits a light day.' && s.links[0].href.endsWith(TABLE.spotify.steady[0]) && s.links[1].href.endsWith(TABLE.apple.steady[0]), s); await shot(again.page, 'M02-light'); await again.ctx.close(); continue; }
    const s = await openMusic(page);
    if (why) check(name + ': "' + why + '"', s.open && s.why === why && s.links[0].href.endsWith(TABLE.spotify[mood][0]) && s.links[1].href.endsWith(TABLE.apple[mood][0]), s);
    else check(name + ': the sheet still opens with a mood', s.open && /fits/.test(s.why) && s.links.length === 2, s);
    await ctx.close();
  }
}

// ---------- framed, as inside Claude: plain links for the viewer to open ----------
{
  const wrap = path.join(OUT_DIR, 'frame-wrap.html');
  fs.writeFileSync(wrap, '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%}</style><iframe src="' + APP_URL + '"></iframe>');
  const { page, ctx } = await open('file://' + wrap, { state: Object.assign({}, base, { pebbles: 10, lv: L(2) }), setup: stub });
  const f = page.frames().find(x => x.url().includes('dist-artifact'));
  await f.locator('#musicBtn').click(); await run(page, 80);
  const links = await f.evaluate(() => [...document.querySelectorAll('#scrim a[data-svc]')].map(a => ({ href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), tag: a.tagName })));
  check('framed: the two links are plain links with no target, only the address', links.length === 2 && links[0].href === 'https://open.spotify.com/playlist/' + TABLE.spotify.upbeat[0] && links[1].href === 'https://music.apple.com/us/playlist/' + TABLE.apple.upbeat[0] && links.every(l => l.target === null && l.rel === 'noopener' && l.tag === 'A'), links);
  await ctx.close();
}

// ---------- small screens, and before the check-in ----------
{
  for (const [w, h] of [[320, 568], [375, 548], [393, 659]]) {
    const { page, ctx } = await open(URL, { state: Object.assign({}, base, { pebbles: 2, lv: L(3) }), viewport: { width: w, height: h }, setup: stub });
    const b = await page.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(), s = r('#todayBtn'), m = r('#musicBtn'), nav = r('#nav'); return { ok: m.right <= document.getElementById('app').getBoundingClientRect().right - 13 && m.bottom <= nav.top && s.width >= 220 && m.width >= 80 && m.bottom <= s.top, startW: s.width }; });
    const s = await openMusic(page);
    const chips = await page.evaluate(() => [...document.querySelectorAll('#scrim .mood')].every(b => b.scrollWidth <= b.clientWidth + 1));
    check(w + 'x' + h + ': the button fits, the sheet fits without scrolling, the mood names are not cut', b.ok && s.open && s.wide === 0 && chips, { b, scroll: s.scroll, chips });
    if (w === 320) await shot(page, 'M03-small');
    await ctx.close();
  }
  const { page, ctx } = await open(URL, {});
  await run(page, 300);
  const first = await page.evaluate(() => document.getElementById('scrim').dataset.kind);
  check('a first open still starts with the check-in, not music', first === 'placement' || first === 'welcome', first);
  const n = await page.evaluate(() => { const C = window.SmoloCore; return [C.normalize({ music: 'spotify' }).music, C.normalize({ music: 'apple' }).music, C.normalize({ music: 'tidal' }).music, C.fresh().music]; });
  check('only Spotify or Apple Music is ever remembered', JSON.stringify(n) === JSON.stringify(['spotify', 'apple', null, null]), n);
  await ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
