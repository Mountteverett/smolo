import { APP_URL } from './where.mjs';
// 0.25.3 (2026-12-10, night): feedback from a user, passed on at 20:30.
//   "It counts up and doesn't tell me what amt of reps i have": the all-out set (it was the max set, "All you have") says what it is and names a
//   number to beat. The user did not know to press Done: the button says what it is for and beats with the count. Jumping jacks: the arms went
//   straight up the body instead of out to the sides and overhead, and from the front the arms were drawn over the head.
import { browser, open, run, still, ls, check, errors, finish, playThrough } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, tapHints: 5 };
const ui = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s), c = document.getElementById('sCard'), btn = q('#sActions .btn.primary'), cs = e => e ? getComputedStyle(e) : {};
  return { acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join(), name: (q('.s-name') || {}).textContent || '', n: (document.getElementById('doseN') || {}).textContent, u: (document.getElementById('doseU') || {}).textContent || '',
    rest: !!q('.resttake'), nx: (q('.rt-amt') || {}).textContent || '', card: c.hidden ? '' : c.dataset.word, btn: btn ? btn.textContent : '', ring: !!q('#sActions .ring') || !!q('#sActions .beat'), back: document.querySelectorAll('#mvBack.ao .wd').length, pebs: document.querySelectorAll('#marks .mrk .mrk-p').length,
    pill: (q('#effort') || {}).textContent || '', pillBg: cs(q('#effort b')).backgroundColor || '', btnBg: cs(btn).backgroundColor || '', best: !!q('#doseN.best'), mood: (q('.stage svg') || { dataset: {} }).dataset.mood || '',
    marks: [...document.querySelectorAll('#marks .mrk')].map(m => m.dataset.k + ':' + m.dataset.v + (m.classList.contains('on') ? '*' : '') + (m.classList.contains('hid') ? '~' : '')).join(' '), aria: (q('#marks') || { getAttribute() { return ''; } }).getAttribute('aria-label') || '',
    at: [...document.querySelectorAll('#marks .mrk')].map(m => Math.round(parseFloat(m.style.getPropertyValue('--at')) * 10) / 10).join(), fill: q('#bar i') ? Math.round(parseFloat(q('#bar i').style.width) || 0) : -1 }; });
const tapA = (page, a) => page.locator('#session [data-a="' + a + '"]').click();
const said = page => page.evaluate(() => window.SmoloCore.said().map(x => typeof x === 'string' ? x : (x.text || x[0] || '')).join(' | '));
// Work through a workout until the rest before an all-out set. Sets on the way are finished as they come.
async function toRest(page) { for (let g = 0; g < 900; g++) { const s = await ui(page), a = s.acts.split(',');
  if (a.includes('feelsave')) return null;
  if (s.rest && /All out/.test(s.nx)) return s;
  if (a.includes('maxdone')) { await run(page, 3300 + 4000); await tapA(page, 'maxdone'); }
  else if (a.includes('start')) { await tapA(page, 'start'); await run(page, 600); } else if (a.includes('skiprest')) await tapA(page, 'skiprest'); else if (a.includes('stophold')) { await run(page, 5000); await tapA(page, 'stophold'); } else if (a.includes('done')) await tapA(page, 'done'); else if (a.includes('counted')) { await tapA(page, 'counted'); await run(page, 100); await tapA(page, 'plus5'); await tapA(page, 'savecount'); } else await run(page, 700);
  await run(page, 40); } return null; }
const until = async (page, pred, step = 100, max = 1200) => { for (let k = 0; k < max; k++) { const s = await ui(page); if (pred(s)) return s; await run(page, step); } return await ui(page); };
try {
  // every move gets a working amount and a best, so whichever one the plan makes all-out has marks to show
  const probe = await open(URL, { state: base }); const ids = await probe.page.evaluate(() => Object.entries(window.SmoloCore.MOVES).map(([k, m]) => [k, m.kind]));
  const txt = await probe.page.evaluate(() => { const C = window.SmoloCore, m = { id: 'squat', kind: 'reps', amt: 10, mv: C.MOVES.squat }; return [C.amtText(Object.assign({ max: true }, m)), C.amtText(m)]; });
  check('wherever a set is listed, an all-out set is named "All out" (it was "Max set"); other sets read as before', txt[0] === 'All out' && txt[1] === '10 reps', txt);
  await probe.ctx.close();
  const seeds = (w, t) => { const work = {}, top = {}; ids.forEach(([k, kind]) => { work[k] = kind === 'reps' ? w : 30; if (t) top[k] = kind === 'reps' ? t : 40; }); return { work, top }; };

  // ---------- the app counts, and the person has a best ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2) }, seeds(10, 12)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    const r = await toRest(page);
    check('the rest before an all-out set says so and names the number to beat: "All out. Your best: 12" (the copy chat’s words since 0.25.4)', !!r && r.nx === 'All out. Your best: 12', r && r.nx);
    await tapA(page, 'skiprest'); await run(page, 30);
    const c0 = await page.evaluate(() => { const c = document.getElementById('sCard'); return { word: c.hidden ? '' : c.dataset.word, letters: c.querySelectorAll('.bw path').length, rows: c.querySelectorAll('.bw').length, boxed: c.querySelectorAll('.bw.box').length, taps: getComputedStyle(c).pointerEvents }; });
    await run(page, 260); const c1 = await page.evaluate(() => document.querySelectorAll('#sCard .bw.box').length);
    check('as the set begins a card takes the screen for a moment: ALL OUT in the logo’s lettering, one row at wordmark size (0.28.1) opening out of its box, and taps go through it', c0.word === 'ALL OUT' && c0.letters === 6 && c0.rows === 1 && c0.boxed === 1 && c0.taps === 'none' && c1 === 0, [c0, c1]);
    const g = await ui(page);
    check('the back plane says ALL OUT in the drawn lettering; the "All out" pill is quiet, so the only yellow is the button; the figure is at full effort', g.back === 2 && g.pill === 'All out' && g.pillBg !== g.btnBg && g.btnBg === 'rgb(255, 214, 10)' && g.mood === '2', [g.back, g.pill, g.pillBg, g.btnBg, g.mood]);
    check('the marks to beat are stone pebbles on a ground line, each with its number: your set, your best, and Smolo a fifth ahead at nine tenths of the way', g.marks === 'set:10 best:12 top:14' && g.at === '64.3,77.1,90' && g.pebs === 3 && g.aria === 'Marks to beat: your set 10, your best 12, Smolo 14', [g.marks, g.at, g.pebs, g.aria]);
    check('one button ends the set and names what a tap does: "Stop the count". Nothing rings or beats around it. No How link while it runs: the set cannot be held', g.acts === 'slower,faster,maxdone,backstep,zpause,skip' && g.btn === 'Stop the count' && !g.ring, [g.acts, g.btn, g.ring]);
    await run(page, 1500); await still(page, 400); const cardGone = (await ui(page)).card;
    let s = await until(page, x => x.u !== 'get set' && x.n === '1', 50);
    check('the count opens on the number to beat, not on "all you have": "your best: 12"', s.n === '1' && s.u === 'your best: 12' && cardGone === '' && s.fill <= 5, [s, cardGone]);
    s = await until(page, x => x.n === '11', 100);
    check('ten done: the first pebble turns solid, the words still name the best, and Smolo says it once: "10 done. Extra from here."', s.marks === 'set:10* best:12 top:14' && s.u === 'your best: 12' && !s.best && /10 done\. Extra from here\./.test(await said(page)) && !/Every rep now is extra|These are extra/.test(await said(page)), [s, await said(page)]);
    s = await until(page, x => x.n === '13', 100);
    check('twelve done: the best pebble turns solid, the count stays plain (no block under it), and the words move on to Smolo’s mark', s.marks === 'set:10* best:12* top:14' && s.u === 'Smolo’s mark: 14' && !s.best && /New best\./.test(await said(page)), [s, await said(page)]);
    s = await until(page, x => x.n === '14', 100); const tie = s.u, tieMarks = s.marks, saidAt14 = await said(page);
    s = await until(page, x => x.n === '15', 100);
    check('Smolo is passed when the rep after its mark begins: the pebble and the words change together', tie === 'Smolo’s mark: 14' && tieMarks === 'set:10* best:12* top:14' && !/outlasted/.test(saidAt14) && s.marks === 'set:10* best:12* top:14*' && s.u === 'past Smolo’s mark' && /You outlasted me\./.test(await said(page)) && s.fill >= 90, [tie, tieMarks, s]);
    s = await until(page, x => x.n === '17', 100);
    check('two more and Smolo says how to end it, for someone who has stopped and is watching the count run on', /Stopped\? Stop the count\./.test(await said(page)), await said(page));
    await tapA(page, 'maxdone'); await run(page, 300); const after = await ui(page);
    // the workout's end is where a best is written down
    if (await playThrough(page) === 'feelsave') { await tapA(page, 'feelsave'); await run(page, 600); }
    const o = await ls(page), tops = Object.entries(o.top || {}).filter(([k, v]) => v === 16 || v === 17).map(([k, v]) => k + ' ' + v), chips = await page.evaluate(() => [...document.querySelectorAll('#rMax span')].map(x => x.textContent).join(' | '));
    check('a tap on it ends the set where it is and rest follows; at the end of the workout the reps done are the new best, shown with the gain', after.rest && tops.length === 1 && /^1[67]\D.*\+[45]/.test(chips), [after.rest, tops, chips]);
    check('no page errors so far', errors.length === 0, errors.slice(0, 5));
    await ctx.close(); }

  // ---------- no best yet ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2) }, seeds(10, 0)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    const r = await toRest(page); await tapA(page, 'skiprest'); await run(page, 3300);
    let s = await until(page, x => x.u !== 'get set' && x.n === '2', 50); const first = s;
    s = await until(page, x => x.n === '11', 100);
    check('with no best yet the number to aim past is the usual set: "All out. Aim past 10", two pebbles, then "Smolo’s mark: 12"', !!r && r.nx === 'All out. Aim past 10' && first.u === 'aim past 10' && first.marks === 'set:10 top:12' && s.u === 'Smolo’s mark: 12' && s.marks === 'set:10* top:12' && !s.best, [r && r.nx, first, s]);
    await ctx.close(); }

  // ---------- two marks side by side ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2) }, seeds(20, 21)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    await toRest(page); await tapA(page, 'skiprest'); await run(page, 2200); await still(page, 300);
    const m = await page.evaluate(() => { const ms = [...document.querySelectorAll('#marks .mrk')], r = ms.map(x => { const b = x.lastChild.getBoundingClientRect(); return { k: x.dataset.k, v: +x.dataset.v, hid: x.classList.contains('hid'), shown: getComputedStyle(x.lastChild).visibility !== 'hidden', l: b.left, r: b.right }; }); const vis = r.filter(x => x.shown); let clash = 0; for (let i = 0; i < vis.length - 1; i++) if (vis[i].r > vis[i + 1].l - 3) clash++; return { r: r.map(x => x.k + ':' + x.v + (x.hid ? '~' : '')).join(' '), clash, ticks: ms.length }; });
    check('when two marks sit too close for both numbers, the lower one keeps its pebble and gives up its number; no two numbers touch', /^set:\d+~ best:\d+ top:\d+$/.test(m.r) && m.clash === 0 && m.ticks === 3, m);
    await ctx.close(); }

  // ---------- a short phone ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, dark: true, viewport: { width: 390, height: 548 }, state: Object.assign({}, base, { lv: L(2) }, seeds(10, 12)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    await toRest(page); await tapA(page, 'skiprest'); await run(page, 3300); await until(page, x => x.n === '13', 100); await still(page, 300);
    const f = await page.evaluate(() => { const b = document.getElementById('sBody'), btn = document.querySelector('#sActions .btn.primary').getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect(), body = b.getBoundingClientRect(); return { over: b.scrollHeight - b.clientHeight, nums: [...document.querySelectorAll('#marks .mrk b')].filter(x => getComputedStyle(x).display !== 'none').length, ticks: document.querySelectorAll('#marks .mrk').length, btnIn: btn.top >= 0 && btn.bottom <= innerHeight, barIn: bar.bottom <= body.bottom + .5, u: document.getElementById('doseU').textContent }; });
    check('on a short phone (548 tall) everything fits with nothing to scroll: the pebbles stay, their numbers go, and the words still name the mark', f.over <= 0 && f.nums === 0 && f.ticks === 3 && f.btnIn && f.barIn && f.u === 'Smolo’s mark: 14', f);
    await ctx.close(); }

  // ---------- counting your own reps ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: false, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2) }, seeds(10, 12)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    await toRest(page); await tapA(page, 'skiprest'); await run(page, 60);
    const s = await ui(page);
    await run(page, 2000); await tapA(page, 'counted'); await run(page, 200);
    const e = await page.evaluate(() => ({ eye: document.querySelector('#sBody .eyebrow').textContent, h: document.querySelector('#sBody .s-name').textContent }));
    check('counting your own reps, the same set shows the same card, pill, number to beat and marks; its button is "Enter reps" (Dec 12; it was "Done"), then "How many?"', s.card === 'ALL OUT' && s.pill === 'All out' && s.n === 'Max' && s.u === 'your best: 12' && s.marks === 'set:10 best:12 top:14' && s.btn === 'Enter reps' && !s.ring && e.eye === 'All out' && e.h === 'How many?', [s, e]);
    await ctx.close(); }

  // ---------- an all-out hold ----------
  { const { ctx, page } = await open(URL, { prep: true, state: { v: 2, placed: true, based: true, intensity: 1, pebbles: 18, streak: 2, lastDone: '2026-12-06', sessions: 9, goal: 'strong', mode: 'custom', follow: false, lv: L(2), tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 }, tapHints: 5 } });
    await run(page, 200); await page.locator('#todayBtn').click(); await run(page, 300);
    let h0 = null, h1 = null, h2 = null, idle = null;
    for (let g = 0; g < 3000 && !h2; g++) { const s = await ui(page), a = s.acts.split(',');
      if (a.includes('feelsave')) break;
      if (a.includes('savecount')) { await tapA(page, 'plus5'); await tapA(page, 'plus5'); await tapA(page, 'savecount'); await run(page, 200); continue; }
      if (a.includes('counted')) { await tapA(page, 'counted'); await run(page, 100); continue; }
      if (a.includes('stophold')) { if (!h0) h0 = s; if (!h1 && /’s mark: \d+$/.test(s.u)) h1 = s; if (/^past Smolo’s mark$/.test(s.u)) { h2 = s; h2.said = await said(page); await tapA(page, 'stophold'); await run(page, 200); break; } await run(page, 1000); continue; }
      if (a.includes('done')) { await tapA(page, 'done'); await run(page, 200); continue; }
      if (a.includes('skiprest')) { await tapA(page, 'skiprest'); await run(page, 200); continue; }
      if (a.includes('start')) { if (s.pill === 'All out' && s.n === 'Max') idle = s; await tapA(page, 'start'); }
      await run(page, 500); }
    if (await playThrough(page) === 'feelsave') { await tapA(page, 'feelsave'); await run(page, 600); }
    const o = await ls(page), tp = Object.values(o.top || {}).filter(v => v >= 55 && v < 60).length;
    check('an all-out hold works the same way in seconds: the time to beat from the first second, pebbles for the set and for Smolo, and its own button, "Stop the clock"', !!idle && /^aim past \d+ sec$/.test(idle.u) && /^set:\d+ top:\d+$/.test(idle.marks) && !!h0 && h0.btn === 'Stop the clock' && !h0.ring && h0.u === idle.u && h0.acts === 'stophold', [idle, h0]);
    check('its pebbles turn solid as the seconds pass them, and a tap keeps the time held', !!h1 && /^set:\d+\* top:\d+$/.test(h1.marks) && /^Smolo’s mark: \d+$/.test(h1.u) && !!h2 && /^set:\d+\* top:\d+\*$/.test(h2.marks) && h2.fill >= 90 && tp === 1, [h1, h2, o.top]);
    await ctx.close(); }

  // ---------- reduced motion ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, reduced: true, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2) }, seeds(10, 12)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    await toRest(page); await tapA(page, 'skiprest'); await run(page, 60); const card = (await ui(page)).card; await run(page, 3300);
    const s = await until(page, x => x.n === '11', 100);
    check('with reduced motion the set still says everything: card, words, pebbles, button', card === 'ALL OUT' && s.btn === 'Stop the count' && s.marks === 'set:10* best:12 top:14' && s.back === 2, [card, s]);
    await ctx.close(); }

  // ---------- front views ----------
  // 0.29.0: jumping jacks is the mover now (tests/mover.mjs checks its arms, hands and feet); the old figure's arm swing is gone with it.
  { const { ctx, page } = await open(URL, { kept: true, state: base });
    await run(page, 300);
    const z = await page.evaluate(() => { const C = window.SmoloCore, order = id => { const t = document.createElement('div'); t.innerHTML = C.figMarkup(id, C.FIGS[id].kf[C.FIGS[id].kf.length > 1 ? 1 : 0], null, 'x', null, null); const els = [...t.querySelectorAll('.live .cj')], h = els.findIndex(e => e.classList.contains('c-head')); return [h, els.length, h > 1 ? els[h - 1].getAttribute('class').replace('cj ', '') + ',' + els[h - 2].getAttribute('class').replace('cj ', '') : '']; };
      return { ohp: order('ohp'), squat: order('squat') }; });
    check('from the front the head is drawn over the arms (arms on top made the figure read as seen from behind); side views are layered as before', z.ohp[0] === 16 && z.ohp[2] === 'c-top,c-skin' && z.squat[0] === 10 && z.ohp[1] === 18 && z.squat[1] === 18, z);
    check('no page errors', errors.length === 0, errors.slice(0, 5));
    await ctx.close(); }
} catch (e) { check('the all-out suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
