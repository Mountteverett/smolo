// 0.25.3 (2026-12-10, night): feedback from a user that Everett passed on at 20:30.
//   "It counts up and doesn't tell me what amt of reps i have": the all-out set (it was the max set, "All you have") says what it is and names a
//   number to beat. The user did not know to press Done: the button says what it is for and beats with the count. Jumping jacks: the arms went
//   straight up the body instead of out to the sides and overhead, and from the front the arms were drawn over the head.
import { browser, open, run, still, ls, check, errors, finish, playThrough } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, seenDials: true, goal: 'strong', char: 'rio', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 }, tapHints: 5 };
const ui = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s), c = document.getElementById('sCard'), btn = q('#sActions .btn.primary'), cs = e => e ? getComputedStyle(e) : {};
  return { acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(), name: (q('.s-name') || {}).textContent || '', n: (document.getElementById('doseN') || {}).textContent, u: (document.getElementById('doseU') || {}).textContent || '',
    rest: !!q('.resttake'), nx: (q('.rt-amt') || {}).textContent || '', card: c.hidden ? '' : c.dataset.word, btn: btn ? btn.textContent : '', ring: !!q('#sActions .beat .ring'), go: !!q('#sActions .beat.go') && !!q('#sActions .ring.go'),
    pill: (q('#effort') || {}).textContent || '', pillBg: cs(q('#effort b')).backgroundColor || '', btnBg: cs(btn).backgroundColor || '', best: !!q('#doseN.best'), mood: (q('.stage svg') || { dataset: {} }).dataset.mood || '',
    marks: [...document.querySelectorAll('#marks .mrk')].map(m => m.dataset.k + ':' + m.dataset.v + (m.classList.contains('on') ? '*' : '') + (m.classList.contains('hid') ? '~' : '')).join(' '), aria: (q('#marks') || { getAttribute() { return ''; } }).getAttribute('aria-label') || '',
    at: [...document.querySelectorAll('#marks .mrk')].map(m => Math.round(parseFloat(m.style.getPropertyValue('--at')) * 10) / 10).join(), fill: q('#bar i') ? Math.round(parseFloat(q('#bar i').style.width) || 0) : -1 }; });
const tapA = (page, a) => page.locator('#session [data-a="' + a + '"]').click();
const said = page => page.evaluate(() => window.RungCore.said().map(x => typeof x === 'string' ? x : (x.text || x[0] || '')).join(' | '));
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
  const probe = await open(URL, { state: base }); const ids = await probe.page.evaluate(() => Object.entries(window.RungCore.MOVES).map(([k, m]) => [k, m.kind]));
  const txt = await probe.page.evaluate(() => { const C = window.RungCore, m = { id: 'squat', kind: 'reps', amt: 10, mv: C.MOVES.squat }; return [C.amtText(Object.assign({ max: true }, m)), C.amtText(m)]; });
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
    check('as the set begins a card takes the screen for a moment: ALL OUT in the logo’s lettering, two rows opening out of their boxes, and taps go through it', c0.word === 'ALL OUT' && c0.letters === 6 && c0.rows === 2 && c0.boxed === 2 && c0.taps === 'none' && c1 === 0, [c0, c1]);
    const g = await ui(page);
    check('under the name a hi-vis pill says "All out" (the same fill as the main button), and the partner is at full effort', g.pill === 'All out' && g.pillBg === g.btnBg && g.btnBg !== '' && g.mood === '2', [g.pill, g.pillBg, g.btnBg, g.mood]);
    check('the bar is a ladder of marks to beat, each a rung with its number: your set, your best, and the partner a fifth ahead at nine tenths of the way', g.marks === 'set:10 best:12 top:14' && g.at === '64.3,77.1,90' && g.aria === 'Marks to beat: your set 10, your best 12, Rio 14', [g.marks, g.at, g.aria]);
    check('one button ends the set and names what a tap does: "Stop the count" (0.25.4; it said "Done", then "Tap when you’re done"). No How link while it runs: the set cannot be held', g.acts === 'slower,faster,maxdone,backstep,skip' && g.btn === 'Stop the count' && g.ring, [g.acts, g.btn, g.ring]);
    const an = await page.evaluate(() => ({ go: !!document.querySelector('#sActions .beat.go .ring.go'), ring: getComputedStyle(document.querySelector('#sActions .ring')).animationName, btn: getComputedStyle(document.querySelector('#sActions .beat')).animationName }));
    check('the button beats with the count-in: a ring leaves it and it swells a little', an.go && an.ring === 'ping' && an.btn === 'swell', an);
    await run(page, 1500); await still(page, 400); const cardGone = (await ui(page)).card;
    let s = await until(page, x => x.u !== 'get set' && x.n === '1', 50);
    check('the count opens on the number to beat, not on "all you have": "your best: 12"', s.n === '1' && s.u === 'your best: 12' && cardGone === '' && s.fill <= 5, [s, cardGone]);
    // a rep ends: the button beats again
    await page.evaluate(() => document.querySelectorAll('#sActions .go').forEach(e => e.classList.remove('go')));
    s = await until(page, x => x.n === '2', 50); const again = (await ui(page)).go;
    check('and with every rep after', again === true, again);
    s = await until(page, x => x.n === '11', 100);
    check('ten done: the first rung lights, the words still name the best, and the partner says it once: "10 done. Extra from here."', s.marks === 'set:10* best:12 top:14' && s.u === 'your best: 12' && !s.best && /10 done\. Extra from here\./.test(await said(page)) && !/Every rep now is extra|These are extra/.test(await said(page)), [s, await said(page)]);
    s = await until(page, x => x.n === '13', 100);
    check('twelve done: the best lights, the number stands on its yellow block, and the words move on to the partner’s mark', s.marks === 'set:10* best:12* top:14' && s.u === 'Rio does 14' && s.best && /New best\./.test(await said(page)), [s, await said(page)]);
    s = await until(page, x => x.n === '14', 100); const tie = s.u, tieMarks = s.marks, saidAt14 = await said(page);
    s = await until(page, x => x.n === '15', 100);
    check('the partner is passed when the rep after its mark begins: the rung and the words change together (before, the words changed a rep early)', tie === 'Rio does 14' && tieMarks === 'set:10* best:12* top:14' && !/outlasted/.test(saidAt14) && s.marks === 'set:10* best:12* top:14*' && s.u === 'past Rio' && /You outlasted me\./.test(await said(page)) && s.fill >= 90, [tie, tieMarks, s]);
    s = await until(page, x => x.n === '17', 100);
    check('two more and the partner says how to end it, for someone who has stopped and is watching the count run on', /Stopped\? Stop the count\./.test(await said(page)), await said(page));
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
    check('with no best yet the number to aim past is the usual set: "All out. Aim past 10", two rungs, then "Rio does 12"', !!r && r.nx === 'All out. Aim past 10' && first.u === 'aim past 10' && first.marks === 'set:10 top:12' && s.u === 'Rio does 12' && s.marks === 'set:10* top:12' && !s.best, [r && r.nx, first, s]);
    await ctx.close(); }

  // ---------- two marks side by side ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2) }, seeds(20, 21)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    await toRest(page); await tapA(page, 'skiprest'); await run(page, 2200); await still(page, 300);
    const m = await page.evaluate(() => { const ms = [...document.querySelectorAll('#marks .mrk')], r = ms.map(x => { const b = x.lastChild.getBoundingClientRect(); return { k: x.dataset.k, v: +x.dataset.v, hid: x.classList.contains('hid'), shown: getComputedStyle(x.lastChild).visibility !== 'hidden', l: b.left, r: b.right }; }); const vis = r.filter(x => x.shown); let clash = 0; for (let i = 0; i < vis.length - 1; i++) if (vis[i].r > vis[i + 1].l - 3) clash++; return { r: r.map(x => x.k + ':' + x.v + (x.hid ? '~' : '')).join(' '), clash, ticks: ms.length }; });
    check('when two marks sit too close for both numbers, the lower one keeps its rung and gives up its number; no two numbers touch', /^set:\d+~ best:\d+ top:\d+$/.test(m.r) && m.clash === 0 && m.ticks === 3, m);
    await ctx.close(); }

  // ---------- a short phone ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, dark: true, viewport: { width: 390, height: 548 }, state: Object.assign({}, base, { lv: L(2) }, seeds(10, 12)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    await toRest(page); await tapA(page, 'skiprest'); await run(page, 3300); await until(page, x => x.n === '13', 100); await still(page, 300);
    const f = await page.evaluate(() => { const b = document.getElementById('sBody'), btn = document.querySelector('#sActions .beat').getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect(), body = b.getBoundingClientRect(); return { over: b.scrollHeight - b.clientHeight, nums: [...document.querySelectorAll('#marks .mrk b')].filter(x => getComputedStyle(x).display !== 'none').length, ticks: document.querySelectorAll('#marks .mrk').length, btnIn: btn.top >= 0 && btn.bottom <= innerHeight, barIn: bar.bottom <= body.bottom + .5, u: document.getElementById('doseU').textContent }; });
    check('on a short phone (548 tall) everything fits with nothing to scroll: the rungs stay, their numbers go, and the words still name the mark', f.over <= 0 && f.nums === 0 && f.ticks === 3 && f.btnIn && f.barIn && f.u === 'Rio does 14', f);
    await ctx.close(); }

  // ---------- counting your own reps ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: false, program: true, dials: false, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2) }, seeds(10, 12)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    await toRest(page); await tapA(page, 'skiprest'); await run(page, 60);
    const s = await ui(page);
    await run(page, 2000); await tapA(page, 'counted'); await run(page, 200);
    const e = await page.evaluate(() => ({ eye: document.querySelector('#sBody .eyebrow').textContent, h: document.querySelector('#sBody .s-name').textContent }));
    check('counting your own reps, the same set shows the same card, pill, number to beat and marks; its button is "Done" (0.25.4; it was "I am done"), then "How many?"', s.card === 'ALL OUT' && s.pill === 'All out' && s.n === 'Max' && s.u === 'your best: 12' && s.marks === 'set:10 best:12 top:14' && s.btn === 'Done' && !s.ring && e.eye === 'All out' && e.h === 'How many?', [s, e]);
    await ctx.close(); }

  // ---------- an all-out hold ----------
  { const { ctx, page } = await open(URL, { prep: true, state: { v: 2, placed: true, based: true, intensity: 1, rung: 18, streak: 2, lastDone: '2026-12-06', xp: 300, sessions: 9, seenPlans: true, goal: 'strong', char: 'rio', mode: 'custom', follow: false, lv: L(2), tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 }, tapHints: 5 } });
    await run(page, 200); await page.locator('#todayBtn').click(); await run(page, 300);
    let h0 = null, h1 = null, h2 = null, idle = null;
    for (let g = 0; g < 3000 && !h2; g++) { const s = await ui(page), a = s.acts.split(',');
      if (a.includes('feelsave')) break;
      if (a.includes('savecount')) { await tapA(page, 'plus5'); await tapA(page, 'plus5'); await tapA(page, 'savecount'); await run(page, 200); continue; }
      if (a.includes('counted')) { await tapA(page, 'counted'); await run(page, 100); continue; }
      if (a.includes('stophold')) { if (!h0) h0 = s; if (!h1 && / holds \d+$/.test(s.u)) h1 = s; if (/^past Rio$/.test(s.u)) { h2 = s; h2.said = await said(page); await tapA(page, 'stophold'); await run(page, 200); break; } await run(page, 1000); continue; }
      if (a.includes('done')) { await tapA(page, 'done'); await run(page, 200); continue; }
      if (a.includes('skiprest')) { await tapA(page, 'skiprest'); await run(page, 200); continue; }
      if (a.includes('start')) { if (s.pill === 'All out' && s.n === 'Max') idle = s; await tapA(page, 'start'); }
      await run(page, 500); }
    if (await playThrough(page) === 'feelsave') { await tapA(page, 'feelsave'); await run(page, 600); }
    const o = await ls(page), tp = Object.values(o.top || {}).filter(v => v >= 55 && v < 60).length;
    check('an all-out hold works the same way in seconds: the time to beat from the first second, rungs for the set and the partner, and its own button, "Stop the clock"', !!idle && /^aim past \d+ sec$/.test(idle.u) && /^set:\d+ top:\d+$/.test(idle.marks) && !!h0 && h0.btn === 'Stop the clock' && h0.ring && h0.u === idle.u && h0.acts === 'stophold', [idle, h0]);
    check('its rungs light as the seconds pass them, and a tap keeps the time held', !!h1 && /^set:\d+\* top:\d+$/.test(h1.marks) && /^Rio holds \d+$/.test(h1.u) && !!h2 && /^set:\d+\* top:\d+\*$/.test(h2.marks) && h2.fill >= 90 && tp === 1, [h1, h2, o.top]);
    await ctx.close(); }

  // ---------- reduced motion ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, reduced: true, viewport: { width: 390, height: 844 }, state: Object.assign({}, base, { lv: L(2) }, seeds(10, 12)) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    await toRest(page); await tapA(page, 'skiprest'); await run(page, 60); const card = (await ui(page)).card; await run(page, 3300);
    const s = await until(page, x => x.n === '11', 100);
    check('with reduced motion the set still says everything (card, words, rungs, button) and nothing beats', card === 'ALL OUT' && s.btn === 'Stop the count' && s.marks === 'set:10* best:12 top:14' && s.go === false && await page.evaluate(() => !document.querySelector('#sActions .go')), [card, s]);
    await ctx.close(); }

  // ---------- the jumping jack ----------
  { const { ctx, page } = await open(URL, { kept: true, state: base });
    await run(page, 300);
    const j = await page.evaluate(() => { const C = window.RungCore, g = C.FIGS.jacks, a = g.kf[0], b = g.kf[1], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), sh = p => [[p.s[0] - 4.6, p.s[1] + .9], [p.s[0] + 4.6, p.s[1] + .9]];
      const reach = p => [1, 2].map(i => d(sh(p)[i - 1], p['w' + i])), full = p => [1, 2].map(i => d(sh(p)[i - 1], p['e' + i]) + d(p['e' + i], p['w' + i]));
      const mid = C.blendPose(g, a, b, .5, 1), old = C.lerpPose(a, b, .5), q1 = C.blendPose(g, a, b, .25, 1), q3 = C.blendPose(g, a, b, .75, 1), e0 = C.blendPose(g, a, b, 0, 1), e1 = C.blendPose(g, a, b, 1, 1);
      const same = (p, q) => Object.keys(q).every(k => Math.abs(p[k][0] - q[k][0]) < .06 && Math.abs(p[k][1] - q[k][1]) < .06), sq = C.FIGS.squat;
      return { arc: g.arc === true, front: g.front === true, midOut: [mid.w1[0], mid.e1[0], sh(mid)[0][0], sh(mid)[1][0], mid.e2[0], mid.w2[0]].map(v => +v.toFixed(1)), midLevel: [mid.w1[1] - sh(mid)[0][1], mid.w2[1] - sh(mid)[1][1]].map(v => +v.toFixed(1)),
        keep: reach(mid).map((v, i) => +(v / full(mid)[i]).toFixed(2)), was: reach(old).map((v, i) => +(v / ((full(a)[i] + full(b)[i]) / 2)).toFixed(2)), mirror: Math.abs((50 - mid.w1[0]) - (mid.w2[0] - 50)) < .1 && Math.abs(mid.w1[1] - mid.w2[1]) < .1,
        rise: [a.w1[1], q1.w1[1], mid.w1[1], q3.w1[1], b.w1[1]].map(v => +v.toFixed(1)), ends: same(e0, a) && same(e1, b), handsApart: +(b.w2[0] - b.w1[0]).toFixed(1), overHead: +(b.hd[1] - b.w1[1]).toFixed(1), downOut: +(50 - a.w1[0]).toFixed(1),
        lens: [a, b].map(p => [d(sh(p)[0], p.e1), d(p.e1, p.w1)].map(v => +v.toFixed(1)).join('/')).join(' '), plain: same(C.blendPose(sq, sq.kf[0], sq.kf[1], .37, 1), C.lerpPose(sq.kf[0], sq.kf[1], .37)) }; });
    check('jumping jacks: halfway up, each hand is out to its side, level with the shoulders, the arm still at full length (blended the old way it folded to a stub in front of the chest)', j.arc && j.front && j.midOut[0] < j.midOut[1] && j.midOut[1] < j.midOut[2] && j.midOut[3] < j.midOut[4] && j.midOut[4] < j.midOut[5] && j.midOut[5] - j.midOut[0] >= 36 && Math.abs(j.midLevel[0]) <= 3.5 && j.keep.every(v => v >= .95) && j.was.every(v => v <= .5) && j.mirror, j);
    check('the hands climb all the way, start by the thighs clear of the trunk, and meet over the head; the two poses are drawn exactly as written, and the arms keep their length', j.rise.every((v, i) => i === 0 || v < j.rise[i - 1]) && j.ends && j.handsApart <= 2 && j.overHead >= 5 && j.downOut >= 7 && j.lens === '6.4/8.4 6.4/8.5', j);
    check('figures without swinging arms blend as they always did', j.plain === true, j.plain);
    const z = await page.evaluate(() => { const C = window.RungCore, order = id => { const t = document.createElement('div'); t.innerHTML = C.figMarkup(id, C.FIGS[id].kf[C.FIGS[id].kf.length > 1 ? 1 : 0], null, 'x', null, { ch: 'ace' }); const els = [...t.querySelectorAll('.live .cj')], h = els.findIndex(e => e.classList.contains('c-head')); return [h, els.length, h > 1 ? els[h - 1].getAttribute('class').replace('cj ', '') + ',' + els[h - 2].getAttribute('class').replace('cj ', '') : '']; };
      return { jacks: order('jacks'), ohp: order('ohp'), squat: order('squat') }; });
    check('from the front the head is drawn over the arms (arms on top made the figure read as seen from behind); side views are layered as before', z.jacks[0] === 16 && z.jacks[2] === 'c-top,c-skin' && z.ohp[0] === 16 && z.squat[0] === 10 && z.jacks[1] === 18 && z.squat[1] === 18, z);
    // on screen: a warm-up of jumping jacks runs, and the arms sweep through the T
    await page.evaluate(() => { const h = document.createElement('div'); h.id = 'jk'; h.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:200px;z-index:999'; document.body.appendChild(h); });
    const live = await page.evaluate(async () => { const C = window.RungCore, t = document.getElementById('jk'); t.innerHTML = C.figMarkup('jacks', C.blendPose(C.FIGS.jacks, C.FIGS.jacks.kf[0], C.FIGS.jacks.kf[1], .5, 1), null, 'x', null, { ch: 'ace' }); const arms = [...t.querySelectorAll('.live .cj')].slice(12, 16).map(e => e.getBBox()); const w = Math.max(...arms.map(b => b.x + b.width)) - Math.min(...arms.map(b => b.x)); t.remove(); return +w.toFixed(1); });
    check('drawn halfway, the arms span more than twice the width of the shoulders', live >= 36, live);
    check('no page errors', errors.length === 0, errors.slice(0, 5));
    await ctx.close(); }
} catch (e) { check('the all-out suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
