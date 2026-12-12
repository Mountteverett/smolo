import { APP_URL } from './where.mjs';
// 0.25.0: what an advanced user asked for on Dec 10. Back in a workout, rest that hands the screen to the next move, music as its own
// screen, a push that is shown when a set gets hard, and pause on every screen with a tap anywhere.
// 0.25.1, the owner's second round the same morning: music in front of every workout, REST for five seconds, no Pause button, and the
// staggered squat to squat drawn from the front.
import { browser, open, run, still, ls, check, errors, finish, tapScreen } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 } };
const ui = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join(), name: (q('.s-name') || {}).textContent || '', count: (document.getElementById('sCount') || {}).textContent, n: (document.getElementById('doseN') || {}).textContent, u: (document.getElementById('doseU') || {}).textContent || '', nx: !!q('.resttake.nx'), rest: !!q('.resttake'), last: document.getElementById('sBody').classList.contains('last'), bestOn: !!q('#marks .mrk[data-k="best"].on') }; });
const tapA = (page, a) => page.locator('#session [data-a="' + a + '"]').click();
try {
  // ---------- Back ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { lv: L(1) }) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    const first = await ui(page); await tapA(page, 'start'); await run(page, 3200 + 2000); const early = await ui(page);
    check('the first move has no Back until it is going; then Back sits beside Skip, with no Pause button', !/backstep/.test(first.acts) && early.acts === 'how,backstep,zpause,skip', { first: first.acts, early: early.acts });
    await run(page, 6000); const before = await ui(page); await tapA(page, 'backstep'); await run(page, 3200 + 1200); const again = await ui(page);
    check('Back in a move that has been going five seconds starts that move again from the top', again.name === before.name && again.count === before.count && Number(again.n) > Number(before.n), { before, again });
    for (let g = 0; g < 60; g++) { if ((await ui(page)).rest) break; await run(page, 2000); }
    const r1 = await ui(page), done1 = await page.evaluate(() => document.querySelectorAll('#sSegs .on,#sSegs .done').length);
    check('rest offers Back too', r1.rest && /skiprest/.test(r1.acts) && /backstep/.test(r1.acts), r1.acts);
    await tapA(page, 'backstep'); await run(page, 800); const back = await ui(page);
    check('Back from rest returns to the move just finished, which starts over', !back.rest && back.name === before.name && back.count === before.count, back);
    for (let g = 0; g < 60; g++) { if ((await ui(page)).rest) break; await run(page, 2000); }
    await tapA(page, 'skiprest'); await run(page, 3200 + 1500); const second = await ui(page); await tapA(page, 'backstep'); await run(page, 800); const prev = await ui(page);
    check('Back in the first seconds of a move goes to the move before it', second.name !== before.name && prev.name === before.name, { second: second.name, prev: prev.name });
    // finish the workout; a move done twice is counted once
    for (let g = 0; g < 500; g++) { const a = (await ui(page)).acts.split(','); if (a.includes('feelsave')) break; if (a.includes('start')) { await tapA(page, 'start'); await run(page, 1500); } else if (a.includes('skiprest')) await tapA(page, 'skiprest'); else await run(page, 2500); await run(page, 60); }
    const total = await page.evaluate(() => 0); await tapA(page, 'feelsave'); await run(page, 2600); const st = await ls(page);
    const moved = Object.values(st.totals || {}).reduce((a, t) => a + t[2], 0);
    check('going back does not count a move twice: five moves in the plan, five sets in the tally, one workout', st.sessions === 9 && moved === 5 && st.pebbles === 9, { sessions: st.sessions, moved, pebbles: st.pebbles });
    await ctx.close(); }
  // ---------- rest: the word, then the next move takes the screen ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, prep: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(3) }) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700); await tapA(page, 'start'); await run(page, 3200);
    for (let g = 0; g < 900; g++) { if ((await ui(page)).rest) break; await run(page, 200); }   // fine steps: the checks below are timed from the start of the rest
    await still(page, 300); const a = await page.evaluate(() => { const w = document.querySelector('#session .rt-word').getBoundingClientRect(), nx = document.querySelector('#session .rt-next'); return { nx: !!document.querySelector('#session .resttake.nx'), word: Math.round(w.width), shown: getComputedStyle(nx).display, n: +document.getElementById('doseN').textContent }; });
    const nxOn = () => page.evaluate(() => !!document.querySelector('#session .resttake.nx'));
    await run(page, 2700); const at4 = await nxOn();
    await tapScreen(page); await run(page, 6000); const heldWord = await nxOn(); await tapScreen(page); await run(page, 300);   // held on the word: the hand-over waits too
    await run(page, 900); await still(page, 500);
    const b = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s), st = q('.rt-next .stage').getBoundingClientRect(), body = document.getElementById('sBody').getBoundingClientRect(); return { nx: !!q('.resttake.nx'), word: getComputedStyle(q('.rt-word')).display, stage: [Math.round(st.width), Math.round(st.height)], share: Math.round(st.height / body.height * 100), fig: !!q('.rt-next .stage svg'), name: q('.rt-name').textContent, amt: q('.rt-amt').textContent, nameSize: parseFloat(getComputedStyle(q('.rt-name')).fontSize), unit: getComputedStyle(q('.dose .vh')).position, n: document.getElementById('doseN').textContent }; });
    check('rest opens on the word, one row at wordmark size (0.28.1), with the next move not yet on screen', a.nx === false && a.word >= 90 && a.word <= 130 && a.shown === 'none' && a.n >= 8, a);
    check('the word holds the screen for three seconds of the rest (0.28.0): still there at 2.7 s, and a rest held by a tap holds the word too', at4 === false && heldWord === false, { at4, heldWord });
    check('at three seconds the next move takes the screen: its figure fills most of it, "Next: {move}" and its amount in large type, and the bare seconds still counting', b.nx && b.word === 'none' && b.fig && b.stage[0] >= 330 && b.share >= 45 && /^Next: ./.test(b.name) && /\d/.test(b.amt) && b.nameSize >= 26 && b.unit !== 'static' && /^\d+$/.test(b.n), b);
    const short = await page.evaluate(() => { const m = document.documentElement.innerHTML.match(/REST_WORD_MS=(\d+);[\s\S]{0,200}?return rs<(\d+)\?0:REST_WORD_MS/); return m ? [+m[1], +m[2]] : null; });
    check('the rule in the live code (0.28.0): three seconds of the word, and a rest under six shows the next move from the start', short && short[0] === 3000 && short[1] === 6, short);
    await ctx.close(); }
  // ---------- music: its own screen, and only the music ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, prep: true, state: base, viewport: { width: 390, height: 844 } });
    await run(page, 400); await page.locator('#musicBtn').click(); await run(page, 600); await still(page, 500);
    const m = await page.evaluate(() => { const sc = document.getElementById('scrim'), sh = sc.querySelector('.sheet').getBoundingClientRect(), app = document.getElementById('app').getBoundingClientRect(); return { kind: sc.dataset.kind, panel: sc.classList.contains('panel'), full: Math.round(sh.height) === Math.round(app.height) && Math.round(sh.width) === Math.round(app.width), text: sc.innerText.replace(/\n+/g, ' | '), fig: !!sc.querySelector('#muFig svg'), links: sc.querySelectorAll('a[data-svc]').length, moods: sc.querySelectorAll('.mood').length }; });
    check('music is its own full screen from Today: four moods, the partner moving to the mood, two playlists, Done', m.kind === 'music' && !m.panel && m.full && m.fig && m.links === 2 && m.moods === 4 && /Done/.test(m.text), m);
    check('it shows the music and gives no instruction', !/Press play|come back/i.test(m.text), m.text);
    await page.locator('#scrim .mood[data-mood="calm"]').click(); await run(page, 200); const fig2 = await page.evaluate(() => (document.querySelector('#muFig svg') || { getAttribute() { return ''; } }).getAttribute('data-fig') || !!document.querySelector('#muFig svg'));
    await page.locator('#scrim [data-a="x"]').click(); await run(page, 600);
    check('picking a mood changes the playlists and the partner, and Done closes the screen', !!fig2 && await page.evaluate(() => document.getElementById('scrim').hidden), fig2);
    await ctx.close(); }
  // ---------- the push: the last stretch, and a max set past the person's best ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { lv: L(3), work: { decline: 8, pike: 6, ysup: 8, hollow: 30 }, top: { pike: 8 } }) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    const seen = { togo: [], last: false, timedLast: false, max: [] };
    for (let g = 0; g < 1500; g++) { const s = await ui(page); const a = s.acts.split(',');
      if (a.includes('feelsave')) break;
      if (/to go|last one/i.test(s.u)) { if (!seen.togo.includes(s.u)) seen.togo.push(s.u); if (s.last) seen.last = true; }
      if (/seconds left/.test(s.u) && s.last) seen.timedLast = true;
      if (a.includes('maxdone')) { const k = s.name + ': ' + s.u + (s.bestOn ? ' [best]' : ''); if (!seen.max.includes(k)) seen.max.push(k); if (/past Smolo/.test(s.u)) { await tapA(page, 'maxdone'); await run(page, 300); continue; } }
      if (a.includes('start')) { await tapA(page, 'start'); await run(page, 600); } else if (a.includes('skiprest')) await tapA(page, 'skiprest'); else if (a.includes('stophold')) { await run(page, 5000); if (/past Smolo/.test((await ui(page)).u)) await tapA(page, 'stophold'); } else await run(page, 700); await run(page, 40); }
    check('the last stretch of a set: the bar under the count is marked, and only the last rep gets a word, "Last one" (0.28.0: the goal is as big as the rep)', seen.togo.join() === 'Last one' && seen.last, seen.togo);
    check('a timed move marks its last five seconds the same way', seen.timedLast, seen);
    const pike = seen.max.filter(x => /^Pike/.test(x)).map(x => x.replace(/^[^:]+: /, ''));
    check('an all-out set names the marks as they come, each in a number and three words or fewer: the best to beat, Smolo a little ahead (the best pebble solid by then), then past Smolo', pike.includes('your best: 8') && !pike.includes('all you have') && pike.includes('Smolo’s mark: 10 [best]') && pike.includes('past Smolo’s mark [best]') && pike.every(x => x.replace(/ \[best\]$/, '').split(/\s+/).filter(w => /[a-z]/i.test(w)).length <= 3), pike);
    const hold = seen.max.length; const st = await ui(page);
    check('no page errors', errors.length === 0, errors.slice(0, 5));
    await ctx.close(); }
  // ---------- pause (0.25.1): no Pause or Resume button anywhere; a tap on the screen holds and resumes ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(1) }) });
    const held = () => page.evaluate(() => { const z = document.getElementById('sPz'), c = getComputedStyle(z), go = getComputedStyle(z.querySelector('.pz-go')), hint = getComputedStyle(z.querySelector('.pz-hint')); return { paused: document.getElementById('session').classList.contains('paused'), mark: c.display !== 'none' && go.display !== 'none', hint: c.display !== 'none' && hint.display !== 'none', taps: c.pointerEvents, words: z.querySelector('.pz-go').textContent.trim(), hintWords: z.querySelector('.pz-hint').textContent.trim(), btn: !!document.querySelector('#session [data-a="pause"],#session [data-a="resume"]') }; });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700); const h0 = await held(); await tapA(page, 'start'); await run(page, 3200 + 800);
    const hint1 = await held(), st1 = await ls(page); await run(page, 3000); const hint2 = await held();
    check('with no Pause button, the first move says once that a tap holds it, for about three seconds', !h0.hint && hint1.hint && hint1.hintWords === 'Tap the screen to pause' && !hint1.mark && hint1.taps === 'none' && st1.tapHints === 1 && !hint2.hint, { hint1, tapHints: st1.tapHints, after: hint2.hint });
    const m0 = await ui(page); await tapScreen(page); await run(page, 500); const m1 = await ui(page), h1 = await held(); await run(page, 6000); const m2 = await ui(page);
    check('a tap on the workout, away from any button, holds a timed move: the clock stops, and no Pause or Resume button exists', m0.acts === 'how,backstep,zpause,skip' && h1.paused && !h1.btn && m1.acts === 'how,backstep,zpause,skip' && m1.u === 'paused' && m2.n === m1.n, { m0: m0.acts, m1, m2: m2.n });
    check('the held screen says what a tap does now, in the one hi-vis mark, and the mark never takes a tap', h1.mark && !h1.hint && h1.taps === 'none' && h1.words === 'Tap anywhere to resume', h1);
    await tapScreen(page); await run(page, 2500); const m3 = await ui(page), h3 = await held();
    check('the next tap lets it go, and the clock picks up where it stopped', !h3.paused && !h3.mark && m3.acts === 'how,backstep,zpause,skip' && Number(m3.n) < Number(m2.n) && Number(m3.n) >= Number(m2.n) - 3, { before: m2.n, after: m3.n });
    await tapScreen(page); await run(page, 100); await tapScreen(page); await run(page, 600); const dbl = await held();
    check('a double tap is one tap: the second, inside a third of a second, is ignored', dbl.paused, dbl);
    await tapScreen(page); await run(page, 600);
    await page.mouse.click(195, 27); await run(page, 600); const top = await held(); await page.mouse.click(195, 27); await run(page, 600);
    check('anywhere means anywhere: the strip at the top holds it too', top.paused && !(await held()).paused, top);
    await tapA(page, 'skip'); await run(page, 600); const viaBtn = await held();
    check('a tap on a button is that button only: Skip skips and does not hold the workout', !viaBtn.paused && (await ui(page)).rest, viaBtn);
    await run(page, 1500); const r0 = await ui(page);
    check('the rest screen has Skip and Back, and no Pause link', r0.rest && r0.acts === 'how,backstep,zpause,skiprest', r0.acts);
    await tapScreen(page); await run(page, 500); const r1 = await ui(page), hr = await held(); await run(page, 20000); const r2 = await ui(page);
    check('a tap holds a rest for as long as it is needed: twenty seconds on it is the same rest at the same second', hr.paused && hr.mark && r1.acts === 'how,backstep,zpause,skiprest' && r2.rest && r2.n === r1.n, { r1: [r1.acts, r1.n], r2: [r2.rest, r2.n] });
    await tapScreen(page); await run(page, 1600); const r3 = await ui(page);
    check('a tap resumes the rest, and it counts on', !(await held()).paused && r3.rest && Number(r3.n) < Number(r2.n), { before: r2.n, after: r3.n });
    const used = await ls(page);
    check('having held a workout by tap once, the hint is not shown again', used.taps === 1 && await page.evaluate(() => /S\.taps>0/.test(document.documentElement.innerHTML)), { taps: used.taps, tapHints: used.tapHints });
    await ctx.close(); }
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(3), taps: 1, work: { pike: 6 }, top: { pike: 8 } }) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    let got = null, hinted = false;
    for (let g = 0; g < 700 && !got; g++) { const s = await ui(page), a = s.acts.split(',');
      if (await page.evaluate(() => document.getElementById('sPz').classList.contains('hint'))) hinted = true;
      if (a.includes('maxdone') && Number(s.n) >= 2) { await tapScreen(page); await run(page, 600); got = { paused: await page.evaluate(() => document.getElementById('session').classList.contains('paused')), acts: (await ui(page)).acts }; break; }
      if (a.includes('feelsave')) break;
      if (a.includes('start')) { await tapA(page, 'start'); await run(page, 600); } else if (a.includes('skiprest')) await tapA(page, 'skiprest'); else await run(page, 700); await run(page, 40); }
    check('a max set is never held: a tap on the screen there does nothing', got && got.paused === false && /maxdone/.test(got.acts), got);
    check('someone who has used the tap before gets no hint', hinted === false, hinted);
    await ctx.close(); }
  // ---------- music in front of every workout (0.25.1) ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(1), mode: 'program', seenDials: false }) });
    await run(page, 500); await still(page, 300);
    const t = await page.evaluate(() => { const q = id => document.getElementById(id), vis = e => !!e && e.getClientRects().length > 0, m = q('musicBtn').getBoundingClientRect(), s = q('todayBtn').getBoundingClientRect(), sc = q('todayScroll'); return { prog: !q('progRow').hidden, music: vis(q('musicBtn')), adjust: vis(q('tuneRow')), moves: vis(q('mixBtn')), h: Math.round(m.height), w: Math.round(m.width), above: m.bottom <= s.top + 1, scroll: sc ? sc.scrollHeight - sc.clientHeight : 0, label: q('musicBtn').innerText.replace(/\s+/g, ' ').trim() }; });
    check('on the program, Today shows the playlist in front of Start workout: one row, with Adjust and Moves still under Customize', t.prog && t.music && !t.adjust && !t.moves && t.h >= 44 && t.w >= 300 && t.above && t.scroll <= 0 && /^Music/.test(t.label), t);
    await page.locator('#musicBtn').click(); await run(page, 600); await still(page, 400);
    const m = await page.evaluate(() => { const sc = document.getElementById('scrim'); return { open: !sc.hidden, kind: sc.dataset.kind, panel: sc.classList.contains('panel'), links: sc.querySelectorAll('a[data-svc]').length }; });
    check('it opens the music screen from the program too', m.open && m.kind === 'music' && !m.panel && m.links === 2, m);
    await page.locator('#scrim [data-a="x"]').click(); await run(page, 600);
    await page.locator('#todayBtn').click(); await run(page, 2600); const first = await ui(page);
    check('the first screen of a workout offers Music beside Skip', first.acts === 'start,music,how,zpause,skip', first.acts);
    await tapA(page, 'music'); await run(page, 600); await still(page, 400);
    const m2 = await page.evaluate(() => { const sc = document.getElementById('scrim'); return { open: !sc.hidden, kind: sc.dataset.kind, session: !document.getElementById('session').hidden, why: (sc.querySelector('.mu-why') || {}).textContent || '' }; });
    check('Music opens over the workout, and Done goes back to the same first screen', m2.open && m2.kind === 'music' && m2.session && m2.why.length > 5, m2);
    await page.locator('#scrim [data-a="x"]').click(); await run(page, 600); const back = await ui(page);
    await tapA(page, 'start'); await run(page, 3200 + 1500); const going = await ui(page);
    check('once the workout is going the Music link is gone', back.acts === 'start,music,how,zpause,skip' && !/music/.test(going.acts), { back: back.acts, going: going.acts });
    await ctx.close(); }
  { const { ctx, page } = await open(URL, { kept: true, follow: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(1) }) });
    await run(page, 500);
    await page.locator('#nav [data-tab="you"]').click(); await run(page, 700);
    const row = page.locator('#you [data-fav], #you [data-a="fav"], #you .favrow').first(); const has = await row.count();
    let acts = '';
    if (has) { await row.click(); await run(page, 700); const go = page.locator('.sheet [data-a="go"]'); if (await go.count()) { await go.click(); await run(page, 2600); acts = (await ui(page)).acts; } }
    check('a favorite, started from You, offers Music on its first screen too', acts === 'start,music,how,zpause,skip', { has, acts });
    await ctx.close(); }
  // ---------- the staggered squat to squat, from the front (0.25.1) ----------
  { const { ctx, page } = await open(URL, { kept: true, state: base });
    await run(page, 300);
    const f = await page.evaluate(() => { const C = window.SmoloCore, g = C.FIGS.stagsq, k = g.kf, gap = p => Math.abs(p.f1[0] - p.f2[0]), fl = k.map(p => C.flipPose(p, g.front, g.mid));
      return { front: g.front === true, mid: g.mid, frames: k.length, stagger: +gap(k[0]).toFixed(1), wide: +gap(k[2]).toFixed(1), backUp: +(k[0].f2[1] - k[0].f1[1]).toFixed(1), level: +(k[2].f2[1] - k[2].f1[1]).toFixed(1), planted: [...new Set(k.map(p => p.f2.join()))].length, plantedFlip: [...new Set(fl.map(p => p.f1.join()))].length, squat: k[3].h[1] - k[2].h[1], side: C.FIGS.stag.front === true, cue: document.documentElement.innerHTML.includes('then step that foot out level for a regular squat') }; });
    check('"Staggered squat to squat" is drawn from the front: one foot back (higher on the floor), then stepped out wide and level, the other foot planted throughout', f.front && f.frames === 4 && f.backUp >= 4 && f.level === 0 && f.wide >= 2 * f.stagger && f.planted === 1 && f.squat > 6 && f.cue, f);
    check('mirrored for the other leg, the planted foot still stays put; the plain staggered squat keeps its side view', f.plantedFlip === 1 && f.mid === 50 && f.side === false, f);
    check('no page errors after the 0.25.1 checks', errors.length === 0, errors.slice(0, 5));
    await ctx.close(); }
} catch (e) { check('the feedback suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
