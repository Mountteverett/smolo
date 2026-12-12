// 0.10.0: the goal, one-sided moves shown, pace on the preview, warm-up and cool-down lengths, encouragement, highlighted personal bests.
import { browser, open, check, finish, run, ls, shot as rawShot, still, errors, checkin, playThrough, step, tapScreen, gone } from './lib6.mjs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const base = { v: 2, placed: true, based: true, intensity: 1, rung: 0, xp: 0, streak: 0, sessions: 0, seenPlans: true, seenDials: true };
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const snap = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s), sd = q('#sides'), say = q('#say');
  return { top: q('#sCount').textContent, eye: q('.eyebrow') ? q('.eyebrow').textContent : '', name: q('.s-name') ? q('.s-name').textContent : '', n: q('#doseN') ? q('#doseN').textContent : '', u: q('#doseU') ? q('#doseU').textContent : '',
    sides: sd ? [...sd.children].map(b => b.textContent + (b.classList.contains('on') ? '+' : '')).join('|') : '', say: say && !say.hidden ? say.textContent : '', pace: q('#paceTxt') ? q('#paceTxt').textContent : '',
    acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(','), segs: [...document.querySelectorAll('#sSegs i')].map(i => i.classList.contains('rs') ? '|' : '.').join(''),
    leg: (() => { const f = q('#stage svg'); if (!f) return ''; const e = f.querySelectorAll('.live .cj'); return e.length ? (e[4].getAttribute('x2') || e[4].getAttribute('d') || '').slice(0, 24) : ''; })(), toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent }; });
const tap = async (page, a) => { await page.locator('#session [data-a="' + a + '"]').click(); await run(page, 120); };
const until = async (page, pred, slice = 100) => { for (let i = 0; i < 6000; i++) { const s = await snap(page); if (pred(s)) return s; await run(page, slice); } throw new Error('the screen never got there'); };
const today = page => page.evaluate(() => ({ sum: document.getElementById('tSum').textContent, note: document.getElementById('tNote').textContent }));
const list = async page => { await page.locator('#mixBtn').click(); await run(page, 80); return page.evaluate(() => ({ sum: document.getElementById('mSum').textContent, rows: [...document.querySelectorAll('#tList li')].map(li => (li.classList.contains('rhead') ? '#' : '') + li.textContent.trim()), ends: document.getElementById('tEnds').hidden ? null : document.getElementById('tEnds').textContent })); };

// ---------- rules ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => {
    const C = window.RungCore, T = 1000, lvs = n => ({ push: n, legs: n, core: n, cardio: n });
    const mk = (rung, lv, prep, more) => C.normalize(Object.assign({ v: 2, placed: true, intensity: 1, rung: rung - 1, lv: lvs(lv), prep }, more || {}));
    const P = (rung, lv, prep, more) => C.buildPlan(mk(rung, lv, prep, more), rung, true, T);
    const shape = p => p.steps.map(x => (x.part ? x.part[0].toUpperCase() : (x.round != null ? String(x.round) : '.')) + ':' + x.id + ':' + x.amt + (x.sides ? 's' : '')).join(' ');
    const secs = p => { let s = (p.steps.length - 1) * (p.rest || 10) + (p.rounds - 1) * 20; p.steps.forEach(x => { s += C.stepSeconds(x); }); return s; };
    const bad = []; let n = 0;
    // every setting, a few rungs and levels: the shape holds and the minutes are honest
    for (const rung of [1, 4, 11, 16, 19]) for (const lv of [0, 2, 3]) for (const w of C.ENDS) for (const c of C.ENDS) for (const mins of [0, 5, 15]) {
      const p = P(rung, lv, { warm: w, cool: c }, { tune: { mins } }), tag = 'r' + rung + ' L' + lv + ' w' + w + ' c' + c + ' m' + mins; n++;
      const warm = p.steps.filter(x => x.part === 'warm'), cool = p.steps.filter(x => x.part === 'cool'), blocks = C.END_BLOCKS;
      if (c ? cool.length !== blocks[c].length || cool.some((x, i) => x.amt !== blocks[c][i] || x.kind !== 'time' || !C.STRETCH[x.id] || x.id === 'calfst' || (x.sides && x.amt < 40)) : cool.length) bad.push(tag + ' cool-down ' + shape(p));
      if (new Set(cool.map(x => x.id)).size !== cool.length) bad.push(tag + ' repeats a stretch');
      if (w > 30 ? warm.length !== blocks[w].length || warm.some((x, i) => x.amt !== blocks[w][i]) : warm.length) bad.push(tag + ' warm-up ' + shape(p));
      if (p.cool !== cool.length) bad.push(tag + ' cool count');
      if (cool.length && p.steps.slice(-cool.length).some(x => x.part !== 'cool')) bad.push(tag + ' cool-down is not last');
      if (warm.length && p.steps.slice(0, warm.length).some(x => x.part !== 'warm')) bad.push(tag + ' warm-up is not first');
      if (p.rounds > 1 && p.steps.length !== p.warm + p.rounds * p.per + p.cool) bad.push(tag + ' circuit shape');
      if (p.rounds > 1 && p.steps.some(x => x.part && x.round !== 0)) bad.push(tag + ' ends carry a round');
      if (mins && p.kind === 'rounds' && Math.abs(secs(p) - mins * 60) > 45 && w + c <= 120) bad.push(tag + ' misses the dial: ' + secs(p));
    }
    const d = P(1, 0, { warm: 30, cool: 30 }), none = P(1, 0, { warm: 0, cool: 0 }), long = P(1, 0, { warm: 300, cool: 300 }), mid = P(11, 2, { warm: 60, cool: 120 }), chk = C.buildPlan(Object.assign(C.fresh(), { placed: true, intensity: 1, lv: { push: 2, legs: 2, core: 2, cardio: 2 }, prep: { warm: 300, cool: 300 } }), 1, true, undefined, C.checkRung('kneepush')), str = P(1, 0, { warm: 300, cool: 300 }, { tune: { style: 'stretch', mins: 10 } });
    const old = P(1, 0, { warm: 30, cool: 0 }), bare = C.buildPlan(C.normalize({ v: 2, placed: true, intensity: 1 }), 1, true, T);
    const again = shape(P(11, 2, { warm: 60, cool: 120 }));
    const cap = [P(14, 3, { warm: 300, cool: 300 }).rounds, P(14, 3, { warm: 30, cool: 0 }).rounds];
    const A = id => C.amtText({ id, mv: C.MOVES[id], kind: C.MOVES[id].kind, amt: 10, sides: !!C.MOVES[id].sides });
    return { n, bad: bad.slice(0, 8), badN: bad.length, d: shape(d), dSum: [d.mins, d.per, d.warm, d.cool], none: shape(none), long: [long.steps.filter(x => x.part === 'warm').map(x => x.id + x.amt).join(','), long.steps.filter(x => !x.part).length, long.cool, long.mins], mid: shape(mid), midSame: again === shape(mid),
      chk: shape(chk), str: str.steps.some(x => x.part), old: shape(old), bare: shape(bare) === shape(old), cap,
      amt: [A('squat'), A('bulgarian'), A('sgbridge'), A('lunge'), A('taps'), A('plank'), A('quadst'), A('crossarm')], each: [C.MOVES.sgbridge.each, C.MOVES.sgbridge.alt, C.MOVES.sgbridge.side, C.MOVES.taps.side, C.MOVES.squat.side],
      norm: [C.normalize({ goal: 'lean' }).goal, C.normalize({ goal: 'rich' }).goal, C.normalize({ prep: { warm: 120, cool: 45 } }).prep, C.normalize({ pins: ['plank', 'x', 'pushup'] }).pins, C.normalize({ cheer: false }).cheer, C.fresh().prep, C.fresh().goal] };
  });
  check('rules: ' + r.n + ' plans across every warm-up and cool-down length keep their shape and land on the dial', r.badN === 0, r.bad);
  check('rules: short and short is the rung as written plus one 30-second stretch, about 4 minutes', /^\.:march:30 \.:squat:8 \.:incline:6 \.:bridge:10 \.:plank:15 C:[a-z]+:30$/.test(r.d) && r.dSum.join() === '4,5,0,1', [r.d, r.dSum]);
  check('rules: none and none drops the rung’s own warm-up: four moves', r.none === '.:squat:8 .:incline:6 .:bridge:10 .:plank:15', r.none);
  check('rules: five minutes each way is five one-minute blocks either side of the four moves', r.long[0] === 'march60,catcow60,jacks60,deepsquat60,downdog60' && r.long[1] === 4 && r.long[2] === 5 && r.long[3] >= 13, r.long);
  check('rules: a circuit keeps its ends outside the rounds, the same every time it is drawn', /^W:\w+:30 W:\w+:30 1:.* 2:\S+ C:\w+:40s? C:\w+:40s? C:\w+:40s?$/.test(r.mid) && r.midSame, r.mid);
  check('rules: a test (now a challenge in Stats) and a stretch session have neither', r.chk === '.:march:30 .:kneepush:undefined' || /^\.:\w+:\d+ \.:\w+:undefined$/.test(r.chk) && !r.str, [r.chk, r.str]);
  check('rules: with the cool-down off a plan is exactly what it was, and a save that says nothing has none', r.old === '.:march:30 .:squat:8 .:incline:6 .:bridge:10 .:plank:15' && r.bare, r.old);
  check('rules: the 20-minute cap looks at the work, not at a long warm-up', r.cap[0] === r.cap[1], r.cap);
  check('rules: amounts say when a move is one-sided', r.amt.join(' | ') === '10 reps | 10 reps each leg | 10 reps each leg | 10 reps, alternating | 10 reps, alternating | 10 sec | 5 sec a side | 5 sec a side', r.amt);
  check('rules: the single-leg bridge is done one leg, then the other', r.each.join() === 'true,,leg,arm,', r.each);
  check('rules: saved goal, lengths and highlights are kept only when they are real ones', JSON.stringify(r.norm) === JSON.stringify(['lean', null, { warm: 120, cool: 0 }, ['pushup', 'plank'], false, { warm: 30, cool: 0 }, null]), r.norm);
  await ctx.close();
}

// ---------- first open: the goal ----------
if (!gone('stage10: first open: the goal', 'the first open is the promise and one question since 0.26.0; v26.mjs checks it')) {
{
  const { page, ctx } = await open(URL, { follow: true });
  await run(page, 300);
  await page.locator('#scrim .charcard[data-c="kit"]').click(); await run(page, 60);
  const g = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { eye: s.querySelector('.eyebrow') ? s.querySelector('.eyebrow').textContent : '', sub: s.querySelector('.sub') ? s.querySelector('.sub').textContent : '', icons: s.querySelectorAll('[data-goal] svg').length, h1: s.querySelector('.h1').textContent, opts: [...s.querySelectorAll('[data-goal]')].map(b => b.querySelector('b').textContent.trim()).join(', '), dots: s.querySelectorAll('.ci-dots i').length, on: s.querySelectorAll('.ci-dots i.on').length, fits: s.scrollHeight <= s.clientHeight + 1 }; });
  check('first open: after the climber, "What brings you here?" and eight reasons (0.25.2), each a sign and a name, with one line on how picking works', g.eye === '' && g.sub === 'Pick all that fit. Your first pick sets your workouts.' && g.icons === 8 && g.h1 === 'What brings you here?' && g.opts === 'Get stronger, Get in shape, Feel better, Build a habit, Lose weight, Stress less, Stay healthy, Get back into it' && g.dots === 10 && g.on === 2 && g.fits, g);
  await shot(page, 'T01-goal');
  await page.locator('#scrim [data-goal="feel"]').click(); await run(page, 60); await page.locator('#scrim [data-a="next"]').click(); await run(page, 60);
  check('a tap keeps the goal, and Next moves to question 1', (await ls(page)).goal === 'feel' && (await ls(page)).goals.join() === 'feel' && /Question 1 of 5/.test(await page.locator('#scrim').textContent()));
  for (const a of [0, 0, 0, 1, 0]) { await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await run(page, 40); }
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 40); await page.locator('#scrim [data-a="later"]').click(); await run(page, 100);
  const st = await ls(page), t = await today(page);
  check('a new climber starts with a short warm-up and a short cool-down', st.prep.warm === 30 && st.prep.cool === 30 && t.sum === '5 moves, about 4 min', [st.prep, t]);
  check('a new climber is on the program: Today shows today’s length, Customize and the playlist (0.25.1), not Adjust or Moves', st.mode === 'program' && !(await page.locator('#progRow').isHidden()) && await page.locator('#tuneRow').isHidden() && await page.locator('#mixBtn').isHidden() && !(await page.locator('#musicBtn').isHidden()) && (await page.locator('#tChips .tchip2').count()) === 6);
  await page.locator('#modeBtn').click(); await run(page, 150);
  check('Customize brings Adjust, Moves and Playlist, and a way back to the program', (await ls(page)).mode === 'custom' && !(await page.locator('#nwOpts').isHidden()) && !(await page.locator('#modeBack').isHidden()));
  const m = await list(page);
  check('the list ends with the cool-down, and offers to change both', m.rows.length === 7 && m.rows[5] === '#Cool-down' && /30 sec$/.test(m.rows[6]) && m.ends === 'Warm-up 30 sec, cool-down 30 sec. Change', m);
  await shot(page, 'T02-list');
  await page.locator('#tEnds').click(); await run(page, 120);
  let e = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { kind: document.getElementById('scrim').dataset.kind, h1: s.querySelector('.h1').textContent, groups: [...s.querySelectorAll('.pills')].map(g => g.dataset.end + ':' + [...g.children].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '+' : '')).join(',')).join(' / '), sum: s.querySelector('#endSum').textContent, fits: s.scrollHeight <= s.clientHeight + 1 }; });
  check('the sheet: six lengths for each, the current ones marked, and the next workout in a line', e.kind === 'ends' && e.h1 === 'Warm-up and cool-down' && e.groups === 'warm:None,30 sec+,1 min,2 min,3 min,5 min / cool:None,30 sec+,1 min,2 min,3 min,5 min' && e.sum === 'Your next workout: 5 moves, about 4 min.' , e);
  await shot(page, 'T03-ends');
  await page.locator('#scrim .pills[data-end="warm"] [data-secs="60"]').click(); await run(page, 60);
  await page.locator('#scrim .pills[data-end="cool"] [data-secs="60"]').click(); await run(page, 60);
  e = await page.evaluate(() => document.querySelector('#endSum').textContent + ' | ' + [...document.querySelectorAll('#scrim [aria-pressed="true"]')].map(b => b.textContent).join(','));
  check('one minute each: four moves between a longer warm-up and cool-down, and Today follows', e === 'Your next workout: 4 moves, about 5 min. | 1 min,1 min' && (await ls(page)).prep.warm === 60 && (await today(page)).sum === '4 moves, about 5 min', e);
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 80); await still(page);
  // the workout itself, counted by the app
  await page.locator('#todayBtn').click(); await run(page, 250);
  let s = await snap(page);
  check('the climber opens with the goal', s.say === 'Here to feel better.' && s.eye === 'Warm-up, 1 of 2' && s.top === '1/8' && s.segs === '..|...|.', s);
  await shot(page, 'T04-start');
  await run(page, 3600); s = await snap(page);
  check('and the bubble goes away by itself', s.say === '', s.say);
  await tap(page, 'start'); s = await until(page, x => x.top === 'Rest');
  s = await until(page, x => x.eye === 'Warm-up, 2 of 2' && /skip/.test(x.acts) && !/start/.test(x.acts));   // going: since 0.25.1 that is Skip with no Start (there is no Pause button)
  s = await until(page, x => x.eye === 'Move 1 of 4');
  check('after the warm-up the moves are numbered on their own', s.eye === 'Move 1 of 4' && s.top === '3/8' && s.name === 'Squat', s);
  const seen = []; let last = '';
  for (let i = 0; i < 4000; i++) { const x = await snap(page); if (x.say && x.say !== last) { seen.push((x.top === 'Rest' ? 'rest: ' : x.name + ': ') + x.say); } last = x.say; if (/feelsave/.test(x.acts)) break; await run(page, 200); }
  check('through the workout the partner calls halfway in one wording, leaves the last reps to the label under the number, and never cheers (0.25.4); a rest says only REST', seen.some(x => x === 'Squat: Halfway.') && !seen.some(x => /Half done|Halfway there|Three more|Last three|One more|Nice work|Good\. Next one|Let’s go/.test(x)) && !seen.some(x => /^rest: /.test(x)), seen);
  console.log('   said: ' + seen.join(' / '));
  s = await snap(page);
  await tap(page, 'feelsave'); await run(page, 200);
  const done = await ls(page);
  check('the whole workout is logged', done.rung === 1 && done.sessions === 1, { rung: done.rung, sessions: done.sessions });
  await ctx.close();
}

}
// ---------- only the warm-up done is not a workout; leaving is answered with the goal ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { goal: 'strong', prep: { warm: 120, cool: 60 } }) });
  await page.locator('#todayBtn').click(); await run(page, 250);
  let s = await snap(page);
  for (let k = 0; k < 3; k++) { await tap(page, 'start'); await run(page, 3200 + 40000 + 400); s = await snap(page); if (/skiprest/.test(s.acts)) await tap(page, 'skiprest'); }
  s = await snap(page);
  check('three warm-up blocks done, the first move up next', s.eye === 'Move 1 of 4', s);
  await page.locator('#sQuit').click(); await run(page, 100);
  const q = await page.evaluate(() => { const sh = document.querySelector('#scrim .sheet'); return { h1: sh.querySelector('.h1').textContent, why: sh.querySelector('.goalline') ? sh.querySelector('.goalline').textContent : '', rest: [...sh.querySelectorAll('.sub')].map(p => p.textContent).join(' || '), acts: [...sh.querySelectorAll('[data-a]')].map(b => b.textContent).join(',') }; });
  check('leaving: reminded of the goal and how little is left', q.h1 === 'Leave this rung?' && /^You came here to get stronger\. \d+ min to go\.$/.test(q.why) && / \|\| Leaving loses this workout\.$/.test(q.rest) && q.acts === 'Keep going,Leave', q);
  await shot(page, 'T05-leave');
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 100); await still(page);
  // skip everything else: a warm-up alone is not logged
  for (let k = 0; k < 12; k++) { s = await snap(page); if (/(^|,)skip(,|$)/.test(s.acts)) await tap(page, 'skip'); else if (/skiprest/.test(s.acts)) await tap(page, 'skiprest'); else break; }
  await run(page, 300);
  const st = await ls(page), toast = await page.evaluate(() => document.getElementById('toast').textContent);
  check('a workout with only its warm-up done is not logged', st.rung === 0 && st.sessions === 0 && /didn’t count/.test(toast), { rung: st.rung, toast });
  await ctx.close();
}

// ---------- one-sided moves say so ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { rung: 11, lv: L(2) }) });   // rung 12: jacks>burpee, lunge>bulgarian, squat>jumpsquat, birddog>taps, wallsit
  const m = await list(page);
  check('the list says which moves are one-sided', m.rows.some(x => /Bulgarian split squat\d+ reps each leg/.test(x)) && m.rows.some(x => /Plank shoulder taps\d+ reps, alternating/.test(x)), m.rows);
  await page.mouse.click(8, 8); await run(page, 80); await still(page);
  await page.locator('#todayBtn').click(); await run(page, 250);
  await tap(page, 'skip'); let s = await until(page, x => x.top === 'Rest');
  check('the rest before it says "each leg"', /Bulgarian split squat \d+ reps each leg/.test(s.name), s.name);
  s = await until(page, x => /Bulgarian/.test(x.name) && x.top !== 'Rest');
  s = await until(page, x => /^of \d+, left leg$/.test(x.u));
  const legA = s.leg;
  check('counting: two pills, "Left leg" filled, and the count says left leg', s.sides === 'Left leg+|Right leg' && /left leg$/.test(s.u), s);
  await shot(page, 'T06-left');
  s = await until(page, x => x.u === 'right leg now');
  check('at the switch: the call names the right leg and the pill moves', s.sides === 'Left leg|Right leg+' && s.toast === 'Right leg now.', s);
  s = await until(page, x => /^of \d+, right leg$/.test(x.u));
  await run(page, 700); s = await snap(page);
  check('the other side is counted as the right leg', s.sides === 'Left leg|Right leg+' && /right leg$/.test(s.u), s);
  await shot(page, 'T07-right');
  s = await until(page, x => x.top === 'Rest'); s = await until(page, x => /Jump squat/.test(x.name) && x.top !== 'Rest');
  check('a two-sided move has no pills', s.sides === '', s);
  await tap(page, 'skip'); s = await until(page, x => /taps/.test(x.name) && x.top !== 'Rest');
  check('a move that alternates says so in one pill', s.sides === 'Alternate arms', s);
  await ctx.close();
  // the figure turns over for the second side: its near and far legs trade places
  const f = await open(URL, { follow: true, state: Object.assign({}, base, { rung: 11, lv: L(2), pace: 1.6 }) });
  const flip = await f.page.evaluate(() => { const C = window.RungCore, fg = C.FIGS.bulgarian.kf[1]; return [fg.f1.join(), fg.f2.join()]; });
  await f.page.locator('#todayBtn').click(); await run(f.page, 250); await tap(f.page, 'skip');
  await until(f.page, x => /^of \d+, left leg$/.test(x.u));
  const feet = () => f.page.evaluate(() => { const c = [...document.querySelectorAll('#stage .live .c-shoe')]; return c.map(e => { const b = e.getBBox(); return Math.round(b.x + b.width / 2) + ',' + Math.round(b.y + b.height / 2); }).join(' '); });
  const before = await feet();
  await until(f.page, x => x.u === 'right leg now'); await run(f.page, 300);
  const after = await feet();
  check('the figure turns over at the switch', before !== after && before.split(' ').reverse().join(' ') === after, { before, after, flip });
  await f.ctx.close();
}

// ---------- pace on the preview ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { rung: 0 }) });
  let m = await list(page);
  await page.locator('#tList .mvbtn[data-m="squat"]').click(); await run(page, 120);
  let c = await page.evaluate(() => { const k = document.getElementById('mCard'); return { pace: k.querySelector('#paceTxt') ? k.querySelector('#paceTxt').textContent : null, btns: [...k.querySelectorAll('.pace [data-a]')].map(b => b.textContent + (b.disabled ? '-' : '')).join(','), fits: document.querySelector('#scrim .sheet').scrollHeight <= document.querySelector('#scrim .sheet').clientHeight + 1 }; });
  check('a move’s card in the list has Slower and Faster with the seconds a rep', c.pace === '2.6 s a rep' && c.btns === 'Slower,Faster' , c);
  // how many times the figure on the card turns round (down or up) in 13 seconds: fewer when the pace is slower
  const loop = async () => { let prev = null, dir = 0, turns = 0; for (let t = 0; t < 13000; t += 50) { const y = await page.evaluate(() => document.querySelector('#mStage svg .live').getBBox().y); if (prev != null && Math.abs(y - prev) > .03) { const d = y > prev ? 1 : -1; if (dir && d !== dir) turns++; dir = d; } prev = y; await run(page, 50); } return turns; };
  const t1 = await loop();
  await page.locator('#mCard [data-a="slower"]').click(); await run(page, 60); await page.locator('#mCard [data-a="slower"]').click(); await run(page, 60);
  c = await page.evaluate(() => document.querySelector('#mCard #paceTxt').textContent);
  const t2 = await loop();
  check('Slower twice: 3.1 seconds a rep, kept, and the figure on the card slows with it', c === '3.1 s a rep' && (await ls(page)).pace === 1.2 && t1 >= 9 && t2 <= t1 - 1, { c, t1, t2 });
  await shot(page, 'T08-card');
  await page.locator('#mCard [data-a="list"]').click(); await run(page, 60);
  await page.locator('#tList .mvbtn[data-m="plank"]').click(); await run(page, 120);
  check('a timed move’s card has no pace', await page.locator('#mCard .pace').count() === 0);
  await page.mouse.click(8, 8); await run(page, 80); await still(page);
  await page.locator('#todayBtn').click(); await run(page, 250); await tap(page, 'skip');
  let s = await until(page, x => x.name === 'Squat' && x.top !== 'Rest');
  await tapScreen(page); await run(page, 120); await tap(page, 'self'); await tap(page, 'follow'); s = await snap(page);
  check('before a count starts: Slower and Faster sit above Start the count', s.acts === 'slower,faster,start,self,backstep,how,skip' && s.pace === '3.1 s a rep', s);
  await tap(page, 'faster'); await tap(page, 'faster'); await tap(page, 'faster'); s = await snap(page);
  check('Faster three times before the count: 2.3 seconds a rep, still waiting for Start', s.pace === '2.3 s a rep' && s.acts === 'slower,faster,start,self,backstep,how,skip' && (await ls(page)).pace === 0.9, s);
  await shot(page, 'T09-before-count');
  await tap(page, 'start'); s = await until(page, x => x.u === 'of 8');
  const t0 = Date.now(); await run(page, 2300 * 3 + 200); s = await snap(page);
  check('and the count runs at that pace', s.n === '4', s);
  await ctx.close();
}

// ---------- encouragement can be turned off; highlighted bests ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { goal: 'habit', rung: 9, lv: L(1), pb: { pushup: 12, plank: 65 } }) });
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 100);
  const rows = () => page.evaluate(() => ({ list: [...document.querySelectorAll('#stats .pbrow')].map(r => { const b = r.querySelector('[data-pb]'); return b.dataset.pb + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + '=' + r.querySelector('b').textContent + ':' + r.querySelector('[data-test]').textContent; }).join(' | '), tiles: [...document.querySelectorAll('#you .stat')].map(t => t.querySelector('b').textContent + ' ' + t.querySelector('span').textContent + (t.classList.contains('pin') ? '*' : '')).join(' | '),
    set: [...document.querySelectorAll('#you .rowbtn[data-a]')].map(b => b.querySelector('span').textContent + '=' + (b.querySelector('b.sw') ? b.querySelector('b.sw').getAttribute('aria-label') + (b.querySelector('b.sw.on') ? '' : '') : b.querySelector('b').textContent)).join(' | ') }));
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 100); await page.locator('#nav [data-tab="you"]').click(); await run(page, 100);
  let y = await rows();
  check('the four bests live in Stats now, each with a way to try or beat it; none highlighted yet', y.list === 'kneepush=No best yet:Try | pushup=12 reps:Beat it | wallsit=No best yet:Try | plank=1:05:Beat it' && await page.locator('#you [data-pb]').count() === 0 && !/\*/.test(y.tiles), y);
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 100);
  await page.locator('#stats [data-pb="plank"]').click(); await run(page, 60);
  await page.locator('#stats [data-pb="wallsit"]').click(); await run(page, 60);
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 100);
  y = await rows(); let st = await ls(page);
  check('star two: they are marked in Stats and stand at the top of the You page', y.list === 'kneepush=No best yet:Try | pushup=12 reps:Beat it | wallsit*=No best yet:Try | plank*=1:05:Beat it' && /^– Wall sit, no best yet\* \| 1:05 Plank, longest hold\* \| /.test(y.tiles) && st.pins.join() === 'plank,wallsit', y);
  await shot(page, 'T10-bests');
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 100);
  await page.locator('#stats [data-pb="plank"]').click(); await run(page, 60);
  await page.locator('#stats [data-pb="pushup"]').click(); await run(page, 60);
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 100);
  y = await rows();
  check('star again to stop; a reps best reads as a best set', /^12 Push-ups, best set\* \| – Wall sit, no best yet\* \| \d/.test(y.tiles) || /^– Wall sit, no best yet\* \| 12 Push-ups, best set\* \| \d/.test(y.tiles), y.tiles);
  check('Settings show the goal, the lengths and encouragement', /Your goal=Build a habit/.test(y.set) && /Warm-up and cool-down=30 sec, none/.test(y.set) && /Encouragement=On \| Count my reps=(On|Off) \| Vibration=On/.test(y.set), y.set);
  await page.locator('#you [data-a="goal"]').click(); await run(page, 100);
  // 0.25.2: the sheet takes any number of reasons and stays open. To change the lead: take the old one back, pick the new one, Done.
  await page.locator('#scrim [data-goal="habit"]').click(); await run(page, 100); await page.locator('#scrim [data-goal="lean"]').click(); await run(page, 100);
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 100); await still(page);
  await page.locator('#you [data-a="cheer"]').click(); await run(page, 60);
  y = await rows(); st = await ls(page);
  check('the goal can be changed and encouragement turned off', /Your goal=Get in shape/.test(y.set) && /Encouragement=Off/.test(y.set) && await page.locator('#you [data-a="cheer"] .sw.on').count() === 0 && st.goal === 'lean' && st.cheer === false, y.set);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 80);
  await page.locator('#todayBtn').click(); await run(page, 300);
  const s = await snap(page), said = await page.evaluate(() => window.RungCore.said().length);
  check('with it off the climber says nothing', s.say === '' && said === 0, { say: s.say, said });
  await page.locator('#sQuit').click(); await run(page, 100);
  const why = await page.evaluate(() => (document.querySelector('#scrim .goalline') || {}).textContent);
  check('the goal is still said when leaving', /^You came here to get in shape\./.test(why || ''), why);
  await ctx.close();
}
// ---------- the place in the workout, drawn above the move's name ----------
{
  const trail = page => page.evaluate(() => { const t = document.querySelector('#session #trail'), e = document.querySelector('#session .eyebrow'), b = e ? e.getBoundingClientRect() : { width: 0, height: 0 };
    return { parts: t ? [...t.children].map(c => c.classList.contains('tc') ? c.querySelector('b').textContent + '[' + [...c.querySelectorAll('.tp i')].map(i => i.classList.contains('cur') ? 'C' : i.classList.contains('next') ? 'N' : i.classList.contains('on') ? 'o' : '.').join('') + ']' : c.classList.contains('tcap') ? '"' + c.textContent + '"' : c.classList.contains('done') ? 'v' : c.classList.contains('dot') ? '*' : c.classList.contains('far') ? '(' + c.children.length + ')' : c.textContent).join(' ') : '',
      eye: e ? e.textContent : '', hid: b.width <= 1 && b.height <= 1, aria: t ? t.getAttribute('aria-hidden') : '', fill: t && t.querySelector('i.cur u') ? parseFloat(t.querySelector('i.cur u').style.width) || 0 : -1, pop: t ? t.querySelectorAll('.just').length : 0,
      fits: t ? t.scrollWidth <= t.clientWidth : false, h: t ? Math.round(t.getBoundingClientRect().height) : 0 }; });
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { rung: 5, lv: L(3), prep: { warm: 60, cool: 30 } }) });
  await page.locator('#todayBtn').click(); await run(page, 300);
  let t = await trail(page);
  check('in the warm-up the trail names it, shows a pip a warm-up step and the three rounds and the cool-down still to come', t.parts === 'Warm-up[C.] 1 2 3 *' && t.pop === 0, t);
  check('the words stay for screen readers and are not drawn; the drawing is hidden from them', t.eye === 'Warm-up, 1 of 2' && t.hid && t.aria === 'true' && t.fits && t.h === 22, t);
  await tap(page, 'start'); await run(page, 3200 + 15000);
  t = await trail(page);
  check('the pip in hand fills as the seconds go by', t.fill > 30 && t.fill < 70, t.fill);
  await until(page, s => /Round 1 of 3, move 1 of 4/.test(s.eye));
  t = await trail(page);
  check('in round 1 the warm-up is ticked and the round opens into its four moves', t.parts === 'v Round 1[C...] 2 3 *' && t.hid, t);
  await run(page, 3200 + 8000);
  const f1 = (await trail(page)).fill; await run(page, 6000); const f2 = (await trail(page)).fill;
  check('the pip fills with the count', f1 > 0 && f2 > f1 && f2 <= 100, [f1, f2]);
  await until(page, s => s.eye === 'Next up');
  t = await trail(page);
  { await run(page, 400); const rt = await page.evaluate(() => { const w = document.querySelector('#session .rt-logo'); return { letters: w ? w.querySelectorAll('.rtc path:not(.lm0)').length : 0, cols: w ? [...w.querySelectorAll('.rtc path:not(.lm0)')].map(p => p.getAttribute('class')).join(',') : '', box: w ? w.classList.contains('box') : null, other: document.querySelectorAll('#session .rt-mark, #sBody .trail').length, next: (document.querySelector('#sBody .rt-next p') || {}).textContent || '', nextFig: document.querySelectorAll('#sBody .rt-next .stage svg').length, acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(','), skip: (document.querySelector('#sActions [data-a="skiprest"]') || {}).textContent, sr: (document.querySelector('#session .s-name') || {}).textContent || '', wide: w ? Math.round(w.getBoundingClientRect().width / document.getElementById('sBody').clientWidth * 100) : 0 }; });
    check('a rest shows REST drawn by the logo’s rules, opened out of its box, with the seconds and Skip, and the next move comes into view under it', /^Next/.test(rt.next) && rt.nextFig === 1 && rt.letters === 4 && rt.cols === 'lg2,lg3,lg4,lg5' && rt.box === false && rt.other === 0 && rt.acts === 'skiprest,backstep,how' && rt.skip === 'Skip' && rt.sr.length > 0 && rt.wide >= 70, rt); }
  await until(page, s => /Round 2 of 3, move 3 of 4/.test(s.eye), 400);
  t = await trail(page);
  check('in round 2 the first round is ticked too', t.parts === 'v v Round 2[ooC.] 3 *', t);
  await until(page, s => s.eye === 'Cool-down', 400);
  t = await trail(page);
  check('the cool-down closes the row with every round ticked', t.parts === 'v v v v Cool-down[C]', t);
  await ctx.close();
  // one pass, and a check
  const one = await open(URL, { follow: true, prep: true, viewport: { width: 320, height: 568 }, state: Object.assign({}, base, { rung: 0, lv: L(0) }) });
  await one.page.locator('#todayBtn').click(); await run(one.page, 300);
  t = await trail(one.page);
  check('with one pass the trail counts the moves, and fits a small phone', t.parts === 'Move 1[C....] *' && t.eye === 'Move 1 of 5' && t.fits, t);
  await one.ctx.close();
  const chk = await open(URL, { state: Object.assign({}, base, { rung: 4, lv: L(1) }) });
  await chk.page.locator('#nav [data-tab="stats"]').click(); await run(chk.page, 100);
  await chk.page.locator('#stats [data-test="pushup"]').click(); await run(chk.page, 300);
  t = await trail(chk.page);
  check('a test taken from Stats is named as a test, the one name it has everywhere (0.25.4)', /^Test\[C\.*\]$/.test(t.parts), t);
  await chk.ctx.close();
}
// ---------- feet on the floor, and the climber on the Ladder page ----------
if (!gone('stage10: feet on the floor, and the climber on the Ladder page', 'the ladder page and its climber are gone; the Trail is checked in v26.mjs and the design tour')) {
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { rung: 5, lv: L(1), streak: 3, goal: 'strong', char: 'rio' }) });
  const feet = await page.evaluate(() => { const C = window.RungCore, sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); document.body.appendChild(sv);
    const box = d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); sv.appendChild(e); const b = e.getBBox(); return { top: b.y, bot: b.y + b.height, w: b.width, h: b.height }; };
    const of = (id, k) => { const o = C.bodyParts(C.FIGS[id].kf[k], false, 1); return { leg: box(o.lg1), shoe: box(o.fo1) }; };
    const out = { plank: of('plank', 0), push: of('pushup', 0), lying: of('superman', 0), kneel: of('birddog', 0), stand: of('squat', 0) }; sv.remove(); return out; });
  const r1 = v => Math.round(v * 10) / 10;
  check('in a plank and a push-up the foot is on its toes and the leg rests on top of it', feet.plank.leg.bot <= feet.plank.shoe.bot - 3 && feet.push.leg.bot <= feet.push.shoe.bot - 3 && feet.plank.shoe.h > feet.plank.shoe.w, [r1(feet.plank.leg.bot), r1(feet.plank.shoe.bot), r1(feet.push.leg.bot), r1(feet.push.shoe.bot)]);
  check('lying face down the foot points back along the floor; no shoe goes through the floor', feet.lying.shoe.w > feet.lying.shoe.h && Object.values(feet).every(f => f.shoe.bot <= 74.06), Object.values(feet).map(f => r1(f.shoe.bot)));
  check('a standing foot is flat, as before', feet.stand.shoe.w > feet.stand.shoe.h * 1.5 && feet.stand.shoe.bot > 73.5, feet.stand.shoe);
  const lad = () => page.evaluate(() => { const c = document.querySelector('#ladder .trw.now .climber'), f = c && c.querySelector('.lfig'), sv = c && c.querySelector('svg'), sy = c && c.querySelector('.lsay'), m = f ? /translateY\(([\d.]+)px\)/.exec(f.style.transform) : null;
    return { y: m ? +m[1] : 0, front: sv ? sv.classList.contains('front') : null, back: sv ? sv.classList.contains('back') : null, shadow: sv ? getComputedStyle(sv.querySelector('.c-shadow')).display : '', pose: sv ? [...sv.querySelectorAll('.live path.cj')].map(e => e.getAttribute('d').slice(0, 18)).join('') : '', say: sy && !sy.hidden ? sy.textContent : '', ch: sv ? sv.dataset.char : '', sheet: !document.getElementById('scrim').hidden, open: !document.getElementById('scrim').hidden || !document.getElementById('session').hidden, n: document.querySelector('#ladder .trw.now').dataset.n }; });
  await page.locator('#nav [data-tab="ladder"]').click(); await run(page, 40);
  const a = await lad(); await run(page, 500); const b = await lad(); await run(page, 2600); const c = await lad();
  check('opening the Ladder page, the climber starts below its rung and climbs up to it', a.n === '6' && a.ch === 'rio' && a.y > 120 && b.y < a.y && b.y > 0 && b.pose !== a.pose && c.y === 0, [a.y, b.y, c.y]);
  check('it climbs with its back to you, hands on the rails, and no floor shadow under it; at the top it turns round to dust off', a.back === true && b.back === true && a.shadow === 'none' && c.back === false && c.front === true, [a.back, b.back, a.shadow, c.back, c.front]);
  const poses = new Set(); for (let i = 0; i < 40; i++) { await run(page, 400); poses.add((await lad()).pose); }
  check('on the rung it keeps moving: standing easy, then looking up, marching, stretching or waving', poses.size > 12, poses.size);
  await page.locator('#ladder .lhit').click(); await run(page, 200);
  const t1 = await lad();
  check('a tap gets a wave and a line about what is next, and does not open the rung', t1.front === true && /^Rung 6 is next\. About \d+ min\.$/.test(t1.say) && !t1.sheet, t1.say);
  await run(page, 3200); const t2 = await lad();
  await page.locator('#ladder .lhit').click(); await run(page, 200); const t3 = await lad();
  check('the line goes away, and the next tap says the goal', t2.say === '' && t3.say === 'Here to get stronger.', [t2.say, t3.say]);
  await page.locator('#ladder .trw.now .t').click(); await run(page, 200);
  check('the rung itself still opens with a tap', (await lad()).open);
  await ctx.close();
  const still = await open(URL, { reduced: true, state: Object.assign({}, base, { rung: 5, lv: L(1) }) });
  await still.page.locator('#nav [data-tab="ladder"]').click(); await run(still.page, 60);
  const s1 = await still.page.evaluate(() => { const c = document.querySelector('#ladder .trw.now .climber'); return { svg: !!c.querySelector('svg'), tf: c.querySelector('.lfig').style.transform }; });
  check('with reduced motion the climber stands on its rung and does not climb', s1.svg && s1.tf === '', s1);
  await still.ctx.close();
}
}
// ---------- UX pass 1: the first welcome, and the reward ----------
if (!gone('stage10: UX pass 1: the first welcome, and the reward', 'the welcome is the promise and the reward is the pebble drop since 0.26.0; v26.mjs checks both')) {
{
  const { page, ctx } = await open(URL, { follow: true });
  const w = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { eye: s.querySelector('.eyebrow').textContent, h1: s.querySelector('.h1').textContent, sub: s.querySelectorAll('.sub,.ci-lede').length, pick: s.querySelector('.ci-pick').textContent, cards: s.querySelectorAll('.charcard').length, strip: s.querySelectorAll('#ciStrip').length, inApp: ['nav', 'tab-ladder', 'tab-you', 'session', 'scrim'].every(id => !!document.getElementById(id).closest('#app')) }; });
  { await run(page, 300); const figs = await page.evaluate(() => [...document.querySelectorAll('#scrim .charcard .cc-fig')].map(e => e.dataset.fig + ':' + (e.querySelector('svg') ? 1 : 0)));
    check('the six partners show six different exercises, and the welcome carries the ladder mark', figs.length === 6 && new Set(figs).size === 6 && figs.every(f => /:1$/.test(f)) && await page.locator('#scrim .ci-hello .lmark path').count() === 5, figs); }
  check('the first screen is an introduction only: a welcome, a headline and the partners, with no explanation of rungs', w.eye === 'Thanks for trying Rung' && w.h1 === 'Your streak starts today' && w.sub === 0 && w.pick === 'Pick your partner. They do every move with you.' && w.cards === 6 && w.strip === 0, w);
  check('every tab, the bottom bar, the workout and the sheet sit inside the app', w.inApp, w);
  // (0.17.0: the welcome no longer explains rungs, so the strip of rungs is gone)
  await page.locator('#scrim .charcard[data-c="kit"]').click(); await run(page, 150);
  await page.locator('#scrim [data-goal="habit"]').click(); await run(page, 150); await page.locator('#scrim [data-a="next"]').click(); await run(page, 150);
  for (const a of [0, 0, 0, 0, 0]) { await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await run(page, 150); }
  const res = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { h1: s.querySelector('.h1').textContent, road: s.querySelectorAll('.ci-road').length, tests: [...s.querySelectorAll('.tchip')].map(b => b.dataset.test + ':' + b.textContent).join(','), pips: [...s.querySelectorAll('.lvp')].map(p => p.getAttribute('aria-label') + ':' + p.querySelectorAll('i.on').length).join(','), next: s.querySelectorAll('[data-a="next"]').length, o: JSON.parse(localStorage.getItem('rung.progress.v1')) }; });
  check('the result says where you are right now, draws the levels, and offers a test on the spot for push, legs and core', /where you are right now/.test(res.h1) && res.road === 0 && res.tests === 'kneepush:Test it,wallsit:Test it,plank:Test it' && res.pips === 'Starter:1,Starter:1,Starter:1,Starter:1' && res.next === 1 && res.o.placed && res.o.based && res.o.setup === 1, res);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 400);
  const len = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { h1: s.querySelector('.h1').textContent, sub: s.querySelector('.sub').textContent, mins: [...s.querySelectorAll('[data-mins]')].map(b => b.dataset.mins + ':' + b.getAttribute('aria-label')).join('|'), foot: [...s.querySelectorAll('.ci-foot [data-a]')].map(b => b.dataset.a).join(',') }; });
  check('then it asks how long, says what is coming from today, and leaves a way out for people with a plan', len.h1 === 'How long is a usual workout?' && /^Today: full body\. Next: /.test(len.sub) && len.mins === '3:3 minutes|5:5 minutes|10:10 minutes|15:15 minutes|20:20 minutes|30:30 minutes' && len.foot === 'back,later,own', len);   // 0.25.2: no XP on this step
  await page.locator('#scrim [data-mins="5"]').click(); await run(page, 400);
  const pgm = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'), o = JSON.parse(localStorage.getItem('rung.progress.v1')); return { h1: s.querySelector('.h1').textContent, rows: [...s.querySelectorAll('.pgrows li')].map(li => li.querySelector('span').textContent + '=' + li.querySelector('b').textContent).join(' | '), acts: [...s.querySelectorAll('[data-a]')].map(b => b.dataset.a).join(','), session: !document.getElementById('session').hidden, mode: o.mode, program: o.program, setup: o.setup }; });
  check('choosing the usual length shows the program it makes: goal, level, length and the first days', pgm.h1 === 'Your program' && /^Goal=Build a habit \| Level=Starter \| A usual workout=5 minutes \| First days=Full body, Hip and core, Push, Leg$/.test(pgm.rows) && pgm.acts === 'begin,back,later' && !pgm.session && pgm.mode === 'program' && pgm.program && pgm.setup === 1, pgm);
  await page.locator('#scrim [data-a="begin"]').click(); await run(page, 400);
  const st = await page.evaluate(() => ({ session: !document.getElementById('session').hidden, sheet: !document.getElementById('scrim').hidden, top: document.getElementById('sCount').textContent, o: JSON.parse(localStorage.getItem('rung.progress.v1')) }));
  check('Start day 1 ends setup and starts rung 1 at once', st.session && !st.sheet && /^1\//.test(st.top) && st.o.placed && st.o.based && st.o.setup === 0 && st.o.goal === 'habit' && st.o.prep.cool === 30 && st.o.aim === 0, [st.session, st.top, st.o.placed, st.o.setup, st.o.tune.mins]);
  await ctx.close();
}
for (const aim of [0, 3]) {
  const seed = Object.assign({}, base, { rung: 2, lv: L(1), xp: 40, streak: 2, best: 2, lastDone: '2026-12-06', sessions: 2, goal: 'strong', aim });
  const { page, ctx } = await open(URL, { state: seed });
  await page.locator('#todayBtn').click(); await run(page, 300);
  const r = await playThrough(page); if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 600); }
  await run(page, 1200);
  const rew = () => page.evaluate(() => { const q = s => document.querySelector('#session ' + s), b = document.getElementById('sBody'); return { did: q('#rstats') ? q('#rstats').textContent : '', streak: q('#rHero').textContent, rec: [...document.querySelectorAll('#aims .rec')].map(x => x.dataset.aim).join(','), pick: q('#aims .aims-h') ? q('#aims .aims-h').textContent : '', opts: [...document.querySelectorAll('#aims [data-aim]')].map(x => x.dataset.aim).join(','), bar: q('.aimbar i') ? q('.aimbar i').style.width : '', note: q('.cue').textContent, scroll: b.scrollHeight - b.clientHeight, aim: JSON.parse(localStorage.getItem('rung.progress.v1')).aim }; });
  let v = await rew();
  if (!aim) {
    check('the reward gives the numbers as one quiet line, XP among them', /^\+\d+ XP\d+ reps\d+ sec\d+ min$/.test(v.did), v.did);
    check('it offers a streak to go for, longer than the one in hand, and says what tomorrow holds', v.streak === '3day streak' && v.pick === 'Pick your streak goal' && v.opts === '7,14,30' && v.rec === '7' && /^Tomorrow: .+, about \d+ min\. 2 rungs to Red\.$/.test(v.note) && v.scroll <= 0, v);
    await page.locator('#session [data-aim="7"]').click(); await run(page, 150);
    v = await rew();
    check('a tap sets it: the streak reads against it with a bar, and it is saved', v.aim === 7 && v.streak === '3day streak of 7' && v.bar === '43%' && v.pick === '', v);
    const kept = await page.evaluate(() => { const C = window.RungCore; return [C.normalize({ aim: 7 }).aim, C.normalize({ aim: 5 }).aim, C.normalize({}).aim, C.fresh().aim]; });
    check('only the listed streak lengths are kept in a save', kept.join(',') === '7,0,0,0', kept);
  } else {
    check('a streak that was reached is said, and the next ones are offered', v.streak === '3day streak' && v.pick === '3 days done. Pick the next one' && v.opts === '7,14,30' && v.bar === '', v);
  }
  await ctx.close();
}
}
// ---------- UX pass 2: Today for a newcomer (rebuilt in 0.17.0: a gym tile, the week, and one block for the next workout) ----------
if (!gone('stage10: UX pass 2: Today for a newcomer (rebuilt in 0.17.0: a gym tile, the week, and one block fo', 'Today shows the pile since 0.26.0; v26.mjs checks it')) {
{
  const view = page => page.evaluate(() => { const g = id => document.getElementById(id), sc = g('todayScroll'); return { card: !g('todayCard').classList.contains('under'), dials: !g('console').hidden, adj: g('tuneRow').getAttribute('aria-pressed'), hide: !g('tuneHide').hidden, move: g('todayCard').dataset.move || '', sub: g('todaySub').textContent, note: g('tNote').textContent, fig: !!document.querySelector('#tcFig svg'), words: g('todayCard').innerText.trim(), old: document.querySelectorAll('#tcTxt,.segbar,#tcStreak').length, due: document.querySelectorAll('#weekBtn .week i.due').length, on: document.querySelectorAll('#weekBtn .week i.on').length, gifts: [...document.querySelectorAll('#progBar i.gf')].map(i => i.style.getPropertyValue('--gc')).join(','), bar: g('progBtn').getAttribute('aria-label'), opts: [...document.querySelectorAll('.nw-opts .nwo')].map(b => b.querySelector('b').textContent + ':' + b.querySelector('span').textContent).join('|'), start: g('todayBtn').textContent, k: g('planK').textContent, scroll: sc.scrollHeight - sc.clientHeight, o: JSON.parse(localStorage.getItem('rung.progress.v1')) }; });
  const kindOf = page => page.evaluate(() => document.getElementById('scrim').hidden ? '' : document.getElementById('scrim').dataset.kind);
  const seed = { v: 2, placed: true, based: true, intensity: 1, seenPlans: true, goal: 'strong', char: 'rio', lv: L(1) };
  const a = await open(URL, { follow: true, dials: false, state: Object.assign({}, seed, { rung: 0 }) });
  await run(a.page, 200);
  let v = await view(a.page);
  check('a newcomer sees the partner at work, the week, and one block for the next workout, not the dials', v.card && !v.dials && v.adj === 'false' && !v.hide && v.fig && !!v.move && v.due === 1 && v.on === 0 && v.scroll <= 0 && /^Adjust:\d+ min\|Moves:\d+ moves\|Music:Choose$/.test(v.opts) && v.start === 'Start workout' && v.k === 'Next workout', v);
  check('the tile names the move it shows and carries no second rung bar; the gifts are outlines on the top bar, in their own colors', /^.+\n.+$/.test(v.words) && v.old === 0 && v.gifts === '#FF5A4D,#FF7A2F' && /at rung 5\./.test(v.bar) && /at rung 10\./.test(v.bar), [v.words, v.old, v.gifts, v.bar]);
  check('with the dials out of view there is no note about them, and nothing under the headline', v.note === '' && v.sub === '', [v.note, v.sub]);
  const holds = await a.page.evaluate(() => ['plank', 'wallsit', 'hollow'].map(id => window.__rungGym(id) === id).join());
  await a.page.evaluate(() => window.__rungGym('squat')); await run(a.page, 100);
  const p1 = await a.page.evaluate(() => document.querySelector('#tcFig .live path.cj').getAttribute('d')); await run(a.page, 1500);
  check('the partner in the tile is alive', p1 !== await a.page.evaluate(() => document.querySelector('#tcFig .live path.cj').getAttribute('d')));
  { await a.page.evaluate(() => window.__rungGym(null)); await run(a.page, 100); const plan = await a.page.evaluate(() => { const C = window.RungCore, o = JSON.parse(localStorage.getItem('rung.progress.v1')); return [...new Set(C.buildPlan(C.normalize(o), 1, true).steps.filter(x => !x.part).map(x => x.id))]; });
    const m1 = (await view(a.page)).move, cap1 = await a.page.locator('#tcCap').innerText(); await a.page.locator('#todayCard').click(); await run(a.page, 100); const m2 = (await view(a.page)).move;
    check('a tap on the tile does not change the move (it hurries the partner)', !!m1 && m1 === m2 && /Tap to speed up$/.test(await a.page.locator('#todayCard').getAttribute('aria-label')), [m1, m2]);
    const seenMoves = new Set([m1]); for (let k = 0; k < 6; k++) { await run(a.page, 4700); seenMoves.add((await view(a.page)).move); }
    check('the tile is the next workout: it goes through that workout’s own moves, each named with its amount', seenMoves.size >= 3 && [...seenMoves].every(m => plan.includes(m)) && /^.+\n.+$/.test(cap1) && (await a.page.locator('#tcPips i').count()) === plan.length, [[...seenMoves], plan, cap1]);
    const g = async id => { await a.page.evaluate(m => window.__rungGym(m), id); await run(a.page, 300); return a.page.evaluate(() => { const c = document.getElementById('todayCard'), cb = c.getBoundingClientRect(), sv = c.querySelector('svg'), b = sv.getBoundingClientRect(), u = b.height / 66, head = c.querySelector('.c-head') ? c.querySelector('.c-head').getBoundingClientRect() : null; return { hang: c.classList.contains('hang'), floor: Math.round(b.top + (74 - 11) * u - (cb.bottom - 3)), bar: Math.round(b.top + (20 - 11) * u - (cb.top + 3)), prop: [...c.querySelectorAll('.prop')].filter(p => getComputedStyle(p).display !== 'none').length, inside: b.left >= cb.left - 1 && b.right <= cb.right + 1, headIn: head ? head.top >= cb.top : null }; }); };
    const pu = await g('pushup'), hg = await g('pullup'), jk = await g('jacks');
    check('floor moves stand on the tile’s bottom border, with the head inside the tile', !pu.hang && Math.abs(pu.floor) <= 1 && pu.inside && Math.abs(jk.floor) <= 1 && jk.headIn === true, [pu, jk]);
    check('pull-ups hang from the tile’s top border, which stands in for the bar', hg.hang && Math.abs(hg.bar) <= 1 && hg.prop === 0, hg); }
  await a.page.locator('#chipStreak').click(); await run(a.page, 400);
  { const s = await a.page.evaluate(() => { const e = document.querySelector('#scrim .sheet'); return { n: e.querySelector('#swN').textContent, flame: e.querySelectorAll('.sw-flame .fl').length, lit: e.querySelectorAll('.sw-flame.lit').length, week: e.querySelectorAll('.sw-week span').length, goal: e.querySelector('.sw-goal p').textContent, ms: [...e.querySelectorAll('.sw-mss span')].map(x => x.textContent).join(','), go: e.querySelector('[data-a="go"]') ? e.querySelector('[data-a="go"]').textContent : '', line: e.querySelector('.sw-line').textContent, fits: e.scrollHeight <= e.clientHeight + 1 }; });
    check('the streak chip opens the streak world: the flame, the week, the next mark and a way to start', await kindOf(a.page) === 'streak' && s.n === '0' && s.flame === 4 && s.lit === 0 && s.week === 7 && s.goal === '3 days to a 3-day streak' && s.ms === '3,7,14,30,50,100' && s.go === 'Start workout' && s.line === 'One workout lights it.' && s.fits, s); }
  await a.page.locator('#scrim .sw-x').click(); await run(a.page, 400);
  await a.page.locator('#chipXp').click(); await run(a.page, 800);
  { const s = await a.page.evaluate(() => { const e = document.querySelector('#scrim .sheet'); return { h1: e.querySelector('.h1').textContent, rows: [...e.querySelectorAll('.xw-rows li b')].map(x => x.textContent).filter(x => x !== '×2').join('|'), bars: e.querySelectorAll('.xw-bars span').length, go: e.querySelector('[data-a="go"]').textContent, fits: e.scrollHeight <= e.clientHeight + 1 }; });
    check('the XP chip says what XP is and how it is earned', await kindOf(a.page) === 'xp' && s.h1 === 'XP is your effort, counted' && s.rows === '10 XP a minute|Double on a bonus rung|Half for practice' && s.bars === 7 && /^Earn \+\d+ XP now$/.test(s.go) && s.fits, s); }
  await a.page.locator('#scrim [data-a="league"]').click(); await run(a.page, 400);
  check('its league link goes to the league', await kindOf(a.page) === '' && !(await a.page.locator('#tab-league').isHidden()));
  await a.page.locator('#buddy').click(); await run(a.page, 300);
  check('the head in the top bar goes to your page', !(await a.page.locator('#tab-you').isHidden()));
  await a.page.locator('#nav [data-tab="today"]').click(); await run(a.page, 300);
  await a.page.locator('#tuneRow').click(); await run(a.page, 200);
  v = await view(a.page);
  check('Adjust opens the dials and it sticks', !v.card && v.dials && v.adj === 'true' && v.hide && v.o.dials === true && v.note === 'Smolo’s pick. Turn Time up to add rounds.', v);
  await a.page.locator('#tuneRow').click(); await run(a.page, 200);
  v = await view(a.page);
  check('Adjust again folds them away', v.card && !v.dials && v.adj === 'false' && v.o.dials === false);
  await a.ctx.close();
  const c = await open(URL, { follow: true, dials: false, state: Object.assign({}, seed, { rung: 2, seenDials: true }) });
  await run(c.page, 200); v = await view(c.page);
  check('someone who has used the dials keeps them in view', !v.card && v.dials && v.hide, v);
  const kept = await c.page.evaluate(() => { const C = window.RungCore; return [C.normalize({ dials: true }).dials, C.normalize({ dials: false }).dials, C.normalize({ dials: 'x' }).dials, C.fresh().dials]; });
  check('the choice is saved as shown, hidden or not yet made', JSON.stringify(kept) === '[true,false,null,null]', kept);
  await c.ctx.close();
  for (const [w, h] of [[375, 548], [320, 568], [393, 659]]) {
    const d = await open(URL, { follow: true, dials: false, viewport: { width: w, height: h }, state: Object.assign({}, seed, { rung: 0 }) });
    await run(d.page, 200); v = await view(d.page);
    const lay = await d.page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), nav = r('#nav'), btn = r('#todayBtn'), card = r('#todayCard'); return { btnAboveNav: btn.bottom <= nav.top + 1, cardH: Math.round(card.height), wide: document.documentElement.scrollWidth <= innerWidth }; });
    check(w + 'x' + h + ': the tile, the week and the next-workout block fit without scrolling', v.card && v.scroll <= 0 && lay.btnAboveNav && lay.cardH >= 90 && lay.wide, [v.scroll, lay]);
    await d.ctx.close();
  }
}
}
// ---------- 0.13.0: landing on Today with "done" said once, the centre tab, all-time stats, sweat ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 0, seenPlans: true, goal: 'strong', char: 'rio', lv: L(2) };
  const { page, ctx } = await open(URL, { prep: true, dials: false, state: seed });
  const tabs = await page.evaluate(() => [...document.querySelectorAll('#nav [data-tab]')].map(b => b.dataset.tab + (b.classList.contains('home') ? '*' : '')).join(' '));
  check('five tabs, Today in the middle and marked as home', tabs === 'ladder league today* stats you', tabs);
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 150);
  check('all-time stats start empty and say how they fill', /^Finish a workout to start the count\.$/.test(await page.locator('#stList').textContent()) && await page.locator('#stQ').count() === 0);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 150);
  await page.locator('#todayBtn').click(); await run(page, 300);
  const r = await playThrough(page); if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 600); }
  await run(page, 1200);
  const rw = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { hero: q('#rHero').textContent, big: getComputedStyle(q('#rHero b')).fontSize, xp: getComputedStyle(q('#xpUp')).fontSize, note: q('.cue').textContent, btn: q('[data-a="close"]').textContent }; });
  check('on the reward the day count leads and XP is small print; the first one says thanks', rw.hero === '1day streak' && parseFloat(rw.big) > 3 * parseFloat(rw.xp) && /^Thanks for starting\. Tomorrow: .+, about \d+ min\. 4 rungs to Red\.$/.test(rw.note) && rw.btn === 'Done', rw);
  await page.locator('#session [data-aim="7"]').click(); await run(page, 150);
  await page.locator('#session [data-a="close"]').click(); await run(page, 500);
  const td = await page.evaluate(() => { const g = id => document.getElementById(id); return { tab: document.querySelector('#nav [aria-current="page"]').dataset.tab, title: g('todayTitle').textContent, sub: g('todaySub').textContent, card: g('todayCard').innerText.trim() + '|' + document.querySelectorAll('#weekBtn .week span').length, tick: document.querySelectorAll('#weekBtn .week i.done').length, words: (g('tab-today').innerText.match(/Done for today/g) || []).length, o: JSON.parse(localStorage.getItem('rung.progress.v1')) }; });
  check('after a workout you land on Today; it is about tomorrow, and "done" is a tick on the week, not words', td.tab === 'today' && /^Tomorrow: /.test(td.title) && td.sub === '' && td.tick === 1 && td.words === 0 && /\|7$/.test(td.card), td);
  const tot = Object.values(td.o.totals), reps = tot.reduce((a, t) => a + t[0], 0);
  check('every move done went into the running tally', tot.length >= 4 && reps > 0 && tot.every(t => t.length === 3 && t[2] >= 1) && td.o.since === '2026-12-07', td.o.totals);
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 150);
  const stx = await page.evaluate(() => ({ tiles: [...document.querySelectorAll('#stats .stat')].map(x => x.textContent).join(' | '), rows: [...document.querySelectorAll('#stList li')].map(li => li.querySelector('span').firstChild.textContent + '=' + li.querySelector('b').textContent), since: document.getElementById('stSince').textContent }));
  check('the stats page lists them, biggest first, with the totals on top', stx.rows.length === tot.length && stx.tiles.indexOf(reps + 'Reps counted') > -1 && /^1Workouts/.test(stx.tiles) && /Moves are counted from Dec 7, 2026\./.test(stx.since), stx);
  await ctx.close();
  // a long list gets a box to find a move in
  const totals = {}; ['squat', 'lunge', 'bridge', 'plank', 'pushup', 'kneepush', 'incline', 'wallsit', 'deadbug', 'birddog', 'superman'].forEach((k, i) => { totals[k] = k === 'plank' || k === 'wallsit' ? [0, 600 + i, 9] : [100 * (i + 1), 0, 10]; });
  const b = await open(URL, { state: Object.assign({}, seed, { rung: 6, sessions: 30, minutes: 150, best: 12, totals, since: '2026-11-01' }) });
  await b.page.locator('#nav [data-tab="stats"]').click(); await run(b.page, 150);
  const n0 = await b.page.locator('#stList li').count();
  await b.page.locator('#stQ').fill('push'); await run(b.page, 100);
  const found = await b.page.locator('#stList li span').allTextContents();
  await b.page.locator('#stQ').fill('zzz'); await run(b.page, 100);
  check('with more than eight moves there is a search box, and it narrows the list as you type', n0 === 11 && found.length === 3 && found.every(x => /push/i.test(x)) && /No move by that name yet/.test(await b.page.locator('#stList').textContent()) && await b.page.locator('#stQ').inputValue() === 'zzz', [n0, found]);
  const kept = await b.page.evaluate(() => { const C = window.RungCore, o = C.normalize({ totals: { squat: [5, 0, 1], nope: [9, 9, 9], plank: 'x', lunge: [-3, 2.7, 1] }, since: 'yesterday' }); return JSON.stringify([o.totals, o.since, C.fresh().totals]); });
  check('only real moves and whole numbers are kept in the tally', kept === '[{"squat":[5,0,1],"lunge":[0,2,1]},null,{}]', kept);
  // sweat: on the skin, and falling toward the floor whatever the body is doing
  const sw = await b.page.evaluate(async () => { const C = window.RungCore, d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:600px;height:400px;z-index:999;background:#fff'; document.body.appendChild(d);
    const out = {};
    for (const id of ['plank', 'squat']) { d.innerHTML = C.figMarkup(id, C.FIGS[id].kf[0], null, id, null, { ch: 'ace', mood: 2 }); const sv = d.firstChild, hd = sv.querySelector('.live .c-hd').getBoundingClientRect(), drops = [...sv.querySelectorAll('.live .c-sweat path')];
      const at = () => drops.map(p => { const r = p.getBoundingClientRect(); return [r.left + r.width / 2, r.top]; });
      out[id] = { n: drops.length, inHead: at().every(q => q[0] > hd.left - 2 && q[0] < hd.right + 2), upright: drops.every(p => { const r = p.getBoundingClientRect(); return r.height > r.width; }), cj: sv.querySelectorAll('.live .cj').length }; }
    d.remove(); return out; });
  check('sweat starts within the head and its drops stay upright, in a plank as in a squat', sw.plank.n === 3 && sw.plank.inHead && sw.plank.upright && sw.squat.inHead && sw.squat.upright && sw.plank.cj === 18, sw);
  await b.ctx.close();
}
// ---------- 0.14.0: the drawn logo, and a colour the user picks ----------
if (!gone('stage10: 0.14.0: the drawn logo, and a colour the user picks', 'the logo is the Smolo lockup since 0.26.0')) {
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 45, seenPlans: true, goal: 'strong', char: 'rio', lv: L(1) };
  { // a colour is something you climb to: at rung 2 the others are locked, and say where they open
    const lk = await open(URL, { state: Object.assign({}, seed, { rung: 2 }) });
    await lk.page.locator('#brand').click(); await run(lk.page, 200);
    const sw0 = await lk.page.evaluate(() => [...document.querySelectorAll('#scrim .hue')].map(b => b.dataset.hue + ':' + (b.classList.contains('locked') ? b.textContent.trim() : 'open')).join(' '));
    await lk.page.locator('#scrim .hue[data-hue="violet"]').click(); await run(lk.page, 150);
    const after = await lk.page.evaluate(() => ({ hue: document.documentElement.dataset.hue, toast: (document.querySelector('.toast') || {}).textContent || '' }));
    check('colours are unlocked by climbing: locked ones show their rung, and a tap says so without changing anything', sw0 === 'yellow:open red:Rung 5 pink:Rung 20 violet:Rung 40 blue:Rung 60 green:Rung 80' && after.hue === 'yellow' && after.toast === 'Violet unlocks when you climb rung 40.', [sw0, after]);
    await lk.ctx.close();
  }
  const { page, ctx } = await open(URL, { state: seed });
  const lg = await page.evaluate(() => { const ps = [...document.querySelectorAll('#brand path:not(.lm0)')], r = ps.map(p => p.getBoundingClientRect()), sv = document.querySelector('#brand svg').getBoundingClientRect();
    return { n: ps.length, colours: new Set(ps.map(p => getComputedStyle(p).stroke)).size, widths: [...new Set(ps.map(p => getComputedStyle(p).strokeWidth))].join(), gaps: r.slice(1).map((b, i) => Math.round((Math.max(sv.left, b.left) - Math.min(sv.right, r[i].right)) * 10) / 10), fills: [...new Set(ps.map(p => getComputedStyle(p).fill))].join(), text: document.getElementById('brand').textContent.trim(), label: document.getElementById('brand').getAttribute('aria-label'), n4: document.querySelector('#brand .lg4').getAttribute('d'), box: [Math.round(sv.width), Math.round(sv.height)], green: getComputedStyle(document.querySelector('#brand .lg4')).stroke }; });
  check('the top bar logo is the mark’s four letters lying down: each one colour, one stroke width, the N green with its stepped crossbar', lg.n === 4 && lg.colours === 4 && lg.widths === '3px' && lg.fills === 'none' && lg.text === '' && /^Rung\./.test(lg.label) && /M1\.5 8H12V16H22\.5$/.test(lg.n4) && lg.box.join() === '96,24' && lg.green === 'rgb(23, 179, 75)', lg);
  check('the letters touch: between one letter’s line and the next there is only their own stroke', lg.gaps.length === 3 && lg.gaps.every(g => Math.abs(g - 3) <= 0.3), lg.gaps);
  const acc = () => page.evaluate(() => ({ v: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), btn: getComputedStyle(document.getElementById('todayBtn')).backgroundColor, hue: document.documentElement.dataset.hue, saved: JSON.parse(localStorage.getItem('rung.progress.v1')).hue }));
  const a0 = await acc();
  await page.locator('#brand').click(); await run(page, 200);
  const sw = await page.evaluate(() => [...document.querySelectorAll('#scrim [data-hue]')].map(b => b.dataset.hue + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' '));
  check('a tap on the logo opens the colour sheet: six to pick from, yellow to start', a0.v === '#FFD60A' && a0.hue === 'yellow' && sw === 'yellow* red pink violet blue green', [a0, sw]);
  await page.locator('#scrim [data-hue="violet"]').click(); await run(page, 150);
  const a1 = await acc();
  check('a pick recolours the app at once and is saved', a1.v === '#9B6DFF' && a1.btn === 'rgb(155, 109, 255)' && a1.hue === 'violet' && a1.saved === 'violet' && await page.locator('#scrim [data-hue="violet"]').getAttribute('aria-pressed') === 'true', a1);
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 400);
  check('Done closes the colour sheet', await page.evaluate(() => document.getElementById('scrim').hidden));
  // A fresh open with the saved colour stands in for a reload: reloading a file page inside this harness now and then re-runs the seeding script
  // against an empty store, which no real browser session does.
  const again = await open(URL, { state: Object.assign({}, seed, { hue: 'violet' }) });
  const a2 = await again.page.evaluate(() => ({ v: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), hue: document.documentElement.dataset.hue }));
  await again.page.locator('#nav [data-tab="you"]').click(); await run(again.page, 150);
  check('a saved colour is there on the next open, and You shows it', a2.v === '#9B6DFF' && a2.hue === 'violet' && /App color\s*Violet/.test(await again.page.locator('#you [data-a="hue"]').textContent()), a2);
  await again.ctx.close();
  const kept = await page.evaluate(() => { const C = window.RungCore; return [C.normalize({ hue: 'green' }).hue, C.normalize({ hue: 'mauve' }).hue, C.fresh().hue].join(); });
  check('only the listed colours are kept in a save', kept === 'green,yellow,yellow', kept);
  await ctx.close();
}
}
// ---------- 0.15.0: the logo opens the app, lies down in the top bar, and is the Ladder tab's left bar; fewer words ----------
if (!gone("stage10: 0.15.0: the logo opens the app, lies down in the top bar, and is the Ladder tab's left bar", 'the logo is the Smolo lockup and the opening is new in 0.26.0; v26.mjs checks the opening')) {
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 6, streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 80 }, xp: 460, sessions: 6, seenPlans: true, goal: 'strong', char: 'rio', lv: L(2), aim: 7, saves: 1 };
  // the opening, for someone coming back
  const a = await open(URL, { state: seed, intro: true, dials: false });
  const st = page => page.evaluate(() => { const i = document.getElementById('intro'), m = document.getElementById('introM'), b = document.querySelector('#brand svg'); return { there: !!i, cls: m ? [...m.classList].filter(c => c !== 'intro-m').sort().join(' ') : '', go: !!(i && i.classList.contains('go')), brand: b.style.visibility || 'shown', build: document.getElementById('app').classList.contains('build'), first: i ? document.getElementById('app').firstElementChild === i : false, dash: m ? getComputedStyle(m.querySelector('.lgc path')).strokeDasharray : '' }; });
  let s = await st(a.page);
  check('opening: the logo is in the page before anything else, as one box of all four letters with their colours dashed through each other', s.there && s.first && s.cls === 'box' && !s.go && /^2[01](\.\d+)?px, 1[89](\.\d+)?px$/.test(s.dash), s);
  await run(a.page, 700);
  // the logo's moves run on real time: wait until it has stopped rather than for a fixed time, so a busy machine cannot catch it half way
  const rest = async (page, sel) => { for (let i = 0, last = ''; i < 40; i++) { await still(page, 150); const v = await page.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return Math.round(r.left * 10) + ',' + Math.round(r.top * 10) + ',' + Math.round(r.width * 10); }, sel); if (v === last && i > 3) return; last = v; } };
  await rest(a.page, '#introM .lgc.c3'); s = await st(a.page);
  const tall = await a.page.evaluate(() => { const r = [...document.querySelectorAll('#introM .lgc')].map(g => g.getBoundingClientRect()); return { xs: r.map(b => Math.round(b.left)), ys: r.map(b => Math.round(b.top)), h: Math.round(r[3].bottom - r[0].top), w: Math.round(r[0].width), mid: Math.round((r[0].top + r[3].bottom) / 2 - innerHeight / 2), cx: Math.round((r[0].left + r[0].right) / 2 - innerWidth / 2) }; });
  check('the box lengthens into the standing ladder, in the middle of the screen: R, U, N, G one under the other, touching', s.cls === 'up' && new Set(tall.xs).size === 1 && Math.abs(tall.ys[1] - tall.ys[0] - 52.5) <= 1 && tall.ys[2] - tall.ys[1] === 56 && Math.abs(tall.ys[3] - tall.ys[2] - 59.5) <= 1 && Math.abs(tall.h - 217) <= 1 && Math.abs(tall.mid) <= 2 && Math.abs(tall.cx) <= 2 && s.dash === '80px, 0px', [s, tall]);
  await run(a.page, 700); s = await st(a.page);
  check('its inner rungs come in, and nothing has moved to the top bar yet', s.cls === 'rungs up' && !s.go && s.brand === 'shown', s);
  await run(a.page, 400); s = await st(a.page);
  check('then it closes back into the box as it travels, and the screen starts to come in behind it', s.go && s.cls === 'box up' && s.brand === 'hidden' && s.build, s);
  await run(a.page, 450); await rest(a.page, '#introM .lgc.c3'); s = await st(a.page);
  const land = await a.page.evaluate(() => { const f = sel => [...document.querySelectorAll(sel)].map(p => p.getBoundingClientRect()), m = f('#introM .lgc path'), b = f('#brand .lgc path:not(.lm0)'); return Math.max(...m.map((r, i) => Math.max(Math.abs(r.left - b[i].left), Math.abs(r.top - b[i].top), Math.abs(r.width - b[i].width), Math.abs(r.height - b[i].height)))); });
  check('from the box it opens to the right, and lands exactly on the top bar logo', s.cls === '' && s.there && land <= 0.6, [s, land]);
  await run(a.page, 520); s = await st(a.page);
  check('the travelling logo hands over to the real one and is gone', !s.there && s.brand === 'shown', s);
  await run(a.page, 950);
  check('and the coming-in ends', !(await st(a.page)).build);
  await a.ctx.close();
  // a tap skips it
  const k = await open(URL, { state: seed, intro: true });
  await a.page.waitForTimeout(0).catch(() => {});
  await k.page.mouse.click(200, 400); await run(k.page, 50);
  const sk = await k.page.evaluate(() => ({ there: !!document.getElementById('intro'), sheet: !document.getElementById('scrim').hidden, session: !document.getElementById('session').hidden, tab: document.querySelector('#nav [aria-current="page"]').dataset.tab }));
  check('a tap during the opening ends it at once and touches nothing underneath', !sk.there && !sk.sheet && !sk.session && sk.tab === 'today', sk);
  await k.ctx.close();
  // reduced motion: no opening
  const r = await open(URL, { state: seed, intro: true, reduced: true });
  check('with reduced motion there is no opening', await r.page.locator('#intro').count() === 0);
  await r.ctx.close();
  // a newcomer: it goes to the mark on the welcome sheet and stays standing
  const n = await open(URL, { follow: true, intro: true });
  await still(n.page, 600);   // the welcome sheet rises on real time; by the time the logo travels (1.6 s in) it has long settled
  await run(n.page, 700); await run(n.page, 700); await run(n.page, 400); await rest(n.page, '#introM .lgc.c3');
  const nw = await n.page.evaluate(() => { const m = document.getElementById('introM'), t = document.querySelector('#scrim .lmark'); if (!m || !t) return { m: !!m, t: !!t }; const f = (root, sel) => [...root.querySelectorAll(sel)].map(p => p.getBoundingClientRect()), a = f(m, '.lgc path'), b = f(t, 'path:not(.lm0)'); return { cls: [...m.classList].filter(c => c !== 'intro-m').sort().join(' '), hid: t.style.visibility, off: Math.max(...a.map((r, i) => Math.max(Math.abs(r.left - b[i].left), Math.abs(r.top - b[i].top), Math.abs(r.width - b[i].width)))) }; });
  check('a newcomer’s logo stays standing and lands exactly on the mark at the head of the welcome sheet', nw.cls === 'rungs up' && nw.hid === 'hidden' && nw.off <= 0.6, nw);
  await run(n.page, 560);
  check('and hands over to it', await n.page.locator('#intro').count() === 0 && (await n.page.evaluate(() => document.querySelector('#scrim .lmark').style.visibility)) === '');
  await n.ctx.close();
  // inside Claude the welcome sheet opens about 2.5 s in (saved progress is looked for first): the ladder stands and waits for it
  const h = await open(URL, { follow: true, intro: true, setup: c => c.addInitScript(() => { window.claude = { use: () => Promise.resolve(null) }; }) });
  await run(h.page, 700); await run(h.page, 700); await run(h.page, 400);
  const w1 = await h.page.evaluate(() => ({ sheet: !document.getElementById('scrim').hidden, go: document.getElementById('intro').classList.contains('go'), cls: [...document.getElementById('introM').classList].filter(c => c !== 'intro-m').sort().join(' ') }));
  await run(h.page, 800); await still(h.page, 500);   // the sheet opens at 2.5 s and rises on real time
  const w2 = await h.page.evaluate(() => ({ sheet: !document.getElementById('scrim').hidden, go: document.getElementById('intro').classList.contains('go') }));
  await run(h.page, 500); await rest(h.page, '#introM .lgc.c3');
  const w3 = await h.page.evaluate(() => { const m = document.getElementById('introM'), t = document.querySelector('#scrim .lmark'); if (!m || !t) return { m: !!m, t: !!t }; const f = (root, sel) => [...root.querySelectorAll(sel)].map(p => p.getBoundingClientRect()), a = f(m, '.lgc path'), b = f(t, 'path:not(.lm0)'); return { go: document.getElementById('intro').classList.contains('go'), cls: [...m.classList].filter(c => c !== 'intro-m').sort().join(' '), off: Math.max(...a.map((r, i) => Math.max(Math.abs(r.left - b[i].left), Math.abs(r.top - b[i].top), Math.abs(r.width - b[i].width)))) }; });
  check('inside Claude, where the welcome sheet opens late, the ladder stands and waits, then lands on the sheet’s mark', !w1.sheet && !w1.go && w1.cls === 'rungs up' && w2.sheet && w3.go && w3.cls === 'rungs up' && w3.off <= 0.6, [w1, w2, w3]);
  await run(h.page, 560);
  check('and is gone, with the top bar logo untouched', await h.page.locator('#intro').count() === 0 && (await h.page.evaluate(() => document.querySelector('#brand svg').style.visibility)) === '');
  await h.ctx.close();

  // the Ladder tab: the left bar is the mark, repeated, and bright as far as you have climbed
  const l = await open(URL, { state: seed });
  await l.page.locator('#nav [data-tab="ladder"]').click(); await run(l.page, 200); await still(l.page, 1500);
  const lad = await l.page.evaluate(() => { const L = document.getElementById('ladder'), b = getComputedStyle(L, '::before'), a = getComputedStyle(L, '::after'), now = L.querySelector('.trw.now .rb').getBoundingClientRect(), lr = L.getBoundingClientRect(), done = L.querySelector('.trw.done:not(.check) .rb');
    return { img: /^url\("data:image\/svg\+xml,/.test(b.backgroundImage) && b.backgroundImage === a.backgroundImage, letters: (b.backgroundImage.match(/%3Cpath/g) || []).length, size: b.backgroundSize, rep: b.backgroundRepeat, w: b.width, left: b.left, faint: b.opacity, bright: a.opacity, fill: /inset\(/.test(a.clipPath) ? Math.round(Math.min(parseFloat(L.style.getPropertyValue('--climbed')), parseFloat(a.height))) : -1, want: Math.round(lr.bottom - 24 - (now.top + now.height / 2)), whole: Math.round(parseFloat(b.height)), doneBar: getComputedStyle(done).backgroundColor, nowBar: getComputedStyle(L.querySelector('.trw.now .rb')).backgroundColor, green: /stroke='%2317B34B'/.test(b.backgroundImage) }; });
  check('Ladder: the left bar is the Rung mark, 36 wide, repeated from the ground up', lad.img && lad.letters === 5 && lad.size === '36px 144px' && /repeat/.test(lad.rep) && lad.w === '36px' && lad.left === '26px' && lad.green, lad);
  check('it is faint above you and bright up to the rung you stand on', lad.faint === '0.3' && lad.bright === '1' && Math.abs(lad.fill - lad.want) <= 1 && lad.fill > 300 && lad.fill < lad.whole, lad);
  check('the logo carries the rungs: climbed rows draw no bar of their own, the one you stand on keeps its ledge', lad.doneBar === 'rgba(0, 0, 0, 0)' && lad.nowBar === 'rgb(255, 214, 10)', [lad.doneBar, lad.nowBar]);
  const rows = await l.page.evaluate(() => { const q = s => document.querySelector(s); return { done: [...document.querySelectorAll('#ladder .trw.done')].map(r => r.querySelectorAll('.s').length).join(''), next: q('#ladder .trw.now .s').textContent, locked: q('#ladder .trw.locked:not(.bonus) .s').textContent, bonus: q('#ladder .trw.bonus.locked .s').textContent, heads: [...document.querySelectorAll('#ladder .landing')].map(x => x.innerText.replace(/\n+/g, ' / ')).join(' | '), chips: document.querySelectorAll('#ladder .landing .gchip').length, gifted: [...document.querySelectorAll('#ladder .trw.gifted')].map(r => r.dataset.n + ':' + r.querySelectorAll('.st .gchip').length).join(), n: document.querySelectorAll('#ladder .trw').length, tests: document.querySelectorAll('#ladder .trw.check').length, dots: document.querySelectorAll('#ladder .summit i').length, words: q('#ladder .summit').textContent }; });
  check('a climbed rung is a name and a tick; the others say what and how long; a bonus rung says double XP', rows.done === '000000' && /^Push, \d+ min$/.test(rows.next) && /^[A-Z][a-z ]+, \d+ min$/.test(rows.locked) && /^Full body, \d+ min, double XP$/.test(rows.bonus), rows);
  check('each floor is named and shows what waits at its top; rungs that give something carry it; no rung is a test', rows.heads === 'Ground floor / At the top: the Ember outfit | First floor / At the top: Pink' && rows.chips === 2 && rows.gifted === '5:0,10:1,20:1' && rows.n === 20 && rows.tests === 0, rows);
  check('the ladder has no top: it trails off in three dots, with no words', rows.dots === 3 && rows.words === '', [rows.dots, rows.words]);
  // the top bar: a flame carries "day streak"
  const chip = await l.page.evaluate(() => { const c = document.getElementById('chipStreak'); return { says: c.getAttribute('aria-label'), text: c.textContent.trim(), flame: c.querySelectorAll('svg').length, lit: c.classList.contains('lit') }; });
  check('top bar: the streak is a flame and a number', chip.says === '2 day streak. Open your streak' && chip.text === '2' && chip.flame === 1 && chip.lit, chip);
  await l.ctx.close();
  // far up: the tab shows two floors below you, yours and the next, and says how many rungs lie under those
  const top = await open(URL, { state: Object.assign({}, seed, { rung: 45 }) });
  await top.page.locator('#nav [data-tab="ladder"]').click(); await run(top.page, 200); await still(top.page, 1500);
  const far = await top.page.evaluate(() => { const r = [...document.querySelectorAll('#ladder .trw')], L = document.getElementById('ladder'); return { first: r[0].dataset.n, last: r[r.length - 1].dataset.n, now: document.querySelector('#ladder .trw.now').dataset.n, below: document.querySelector('#ladder .landing.below').textContent, title: document.querySelector('#ladder .trw.now .t').textContent, fill: Math.round(Math.min(parseFloat(L.style.getPropertyValue('--climbed')), parseFloat(getComputedStyle(L, '::after').height))), whole: Math.round(parseFloat(getComputedStyle(L, '::before').height)), heads: [...document.querySelectorAll('#ladder .landing:not(.below) b')].map(b => b.textContent).join() }; });
  check('at rung 46 the tab runs from rung 21 to rung 60 and says 20 rungs lie below', far.first === '21' && far.last === '60' && far.now === '46' && far.below === '20 rungs below' && far.heads === 'Second floor,Third floor,Fourth floor,Fifth floor' && far.fill > 1000 && far.fill < far.whole, far);
  check('a rung past the written twenty is named for its work', /^(Full body|Push|Pull|Leg|Core|Hip and core) day$/.test(far.title), far.title);
  await top.ctx.close();
  // the questions: the bars above count them, so the words "Question 2 of 5" are for screen readers only
  const q = await open(URL, { follow: true });
  await q.page.locator('#scrim .charcard[data-c="rio"]').click(); await run(q.page, 100);
  await q.page.locator('#scrim [data-goal="lean"]').click(); await run(q.page, 100); await q.page.locator('#scrim [data-a="next"]').click(); await run(q.page, 100);
  const q1 = await q.page.evaluate(() => { const s = document.querySelector('#scrim .sheet'), e = s.querySelector('.eyebrow'); return { eye: e.textContent, hidden: e.classList.contains('vh') && e.getBoundingClientRect().width <= 1, sub: s.querySelector('.sub').textContent, on: s.querySelectorAll('.ci-dots i.on').length }; });
  check('a question shows its place on the bars, not in words, and one line that says what counts', q1.eye === 'Question 1 of 5' && q1.hidden && q1.sub === 'Full push-ups, chest close to the floor.' && q1.on === 3, q1);
  for (const v of [1, 1, 1]) { await q.page.locator('#scrim .opt[data-v="' + v + '"]').click(); await run(q.page, 100); }
  const q4 = await q.page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { h1: s.querySelector('.h1').textContent, sub: s.querySelector('.sub').textContent, fits: s.scrollHeight <= s.clientHeight + 1 }; });
  check('a question that needs no defining has no line under it', /How active/.test(q4.h1) && q4.sub === '' && q4.fits, q4);
  await q.ctx.close();
}
}
// ---------- 0.16.0: the ladder has no top; floors and gifts; tests in Stats; XP by the clock; setup that fills the screen ----------
if (!gone('stage10: 0.16.0: the ladder has no top; floors and gifts; tests in Stats; XP by the clock; setup th', 'the ladder, its floors and setup were rebuilt in 0.26.0; v26.mjs and the design tour check the Trail, the pile and setup')) {
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 4, streak: 4, best: 4, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 80 }, xp: 320, sessions: 4, seenPlans: true, goal: 'strong', char: 'rio', lv: L(2), aim: 7, saves: 1 };
  const finishRung = async page => { await page.locator('#todayBtn').click(); await run(page, 300); const r = await playThrough(page); if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 600); } await run(page, 1500); };
  const reward = page => page.evaluate(() => { const g = document.getElementById('rGift'), q = s => document.querySelector('#session ' + s); return { eye: q('.eyebrow').textContent, gift: g ? g.innerText.replace(/\n+/g, ' / ') : '', xp: (document.getElementById('rstats') || { innerText: '' }).innerText.split('\n')[0], note: q('.cue').textContent, o: JSON.parse(localStorage.getItem('rung.progress.v1')) }; });
  // rung 5: the first bonus rung pays double and unlocks the first colour
  const a = await open(URL, { follow: true, dials: false, state: seed });
  const before = await a.page.evaluate(() => ({ xp: document.getElementById('todayBtn').dataset.xp, dbl: document.getElementById('todayBtn').classList.contains('dbl'), says: document.getElementById('todayBtn').getAttribute('aria-label'), mins: +(document.getElementById('tSum').textContent.match(/(\d+) min/) || [])[1], title: document.getElementById('todayTitle').textContent, head: getComputedStyle(document.querySelector('#progBar i.now')).boxShadow.length > 4 && document.querySelector('#progBar i.now').classList.contains('gf') }));
  check('XP follows the clock and rides on the Start button: ten a minute, doubled on a bonus rung', before.xp === '+' + before.mins * 20 + ' XP' && before.dbl && before.says === 'Start workout, ' + before.mins * 20 + ' XP, doubled on this bonus rung' && before.title === 'Bonus rung' && before.head === true, before);
  await finishRung(a.page);
  let rw = await reward(a.page);
  check('climbing rung 5 pays the doubled XP and unlocks Red, shown as the thing itself with one button', rw.eye === 'Rung 5 climbed' && rw.gift === 'Red unlocked / A new color for the app / Use it' && rw.xp === '+' + before.mins * 20 + ' XP, doubled' && rw.o.rung === 5 && rw.o.xp === 320 + before.mins * 20 && /5 rungs to the Ember outfit\.$/.test(rw.note), rw);
  await a.page.locator('#session [data-a="usegift"]').click(); await run(a.page, 100);
  const used = await a.page.evaluate(() => ({ hue: document.documentElement.dataset.hue, saved: JSON.parse(localStorage.getItem('rung.progress.v1')).hue, btn: document.querySelector('#session [data-a="usegift"]').textContent, off: document.querySelector('#session [data-a="usegift"]').disabled }));
  check('"Use it" turns the app red on the spot', used.hue === 'red' && used.saved === 'red' && used.btn === 'In use' && used.off, used);
  await a.ctx.close();
  // rung 10: the top of the ground floor
  const b = await open(URL, { follow: true, dials: false, state: Object.assign({}, seed, { rung: 9 }) });
  await finishRung(b.page); rw = await reward(b.page);
  check('rung 10 reaches the first floor and unlocks an outfit', rw.eye === 'Rung 10 climbed. First floor reached' && rw.gift === 'Ember outfit unlocked / A new outfit for your partner / Wear it' && rw.o.rung === 10, rw);
  const top0 = await b.page.evaluate(() => getComputedStyle(document.querySelector('#stage .fig')).getPropertyValue('--c-top').trim());
  await b.page.locator('#session [data-a="usegift"]').click(); await run(b.page, 200);
  const worn = await b.page.evaluate(() => ({ fit: JSON.parse(localStorage.getItem('rung.progress.v1')).fit, top: getComputedStyle(document.querySelector('#stage .fig')).getPropertyValue('--c-top').trim() }));
  check('"Wear it" puts the partner in it at once', worn.fit === 'ember' && worn.top === '#FF7A2F' && top0 !== worn.top, [top0, worn]);
  await b.page.locator('#session [data-a="close"]').click(); await run(b.page, 500);
  const td = await b.page.evaluate(() => ({ eye: document.getElementById('todayEye').textContent, sec: document.getElementById('todaySec').textContent, bar: document.querySelectorAll('#progBar i').length + ':' + document.querySelectorAll('#progBar i.on').length, card: [...document.querySelectorAll('#progBar i.gf')].map(i => i.style.getPropertyValue('--gc')).join(',') }));
  check('Today then stands on the first floor, with a fresh bar of ten', td.eye === 'Rung 11' && td.sec === 'First floor' && td.bar === '10:0' && td.card === '#FF4F9A', td);
  // outfits: on one line in the partner sheet, locked until their rung
  await b.page.locator('#buddy').click(); await run(b.page, 200); await b.page.locator('#tab-you [data-a="chars"]').click(); await run(b.page, 200); await still(b.page, 400);
  const fits = await b.page.evaluate(() => ({ row: [...document.querySelectorAll('#fitRow [data-fit]')].map(x => x.dataset.fit + ':' + (x.classList.contains('locked') ? x.textContent.trim() : (x.getAttribute('aria-pressed') === 'true' ? 'on' : 'open'))).join(' '), oneLine: new Set([...document.querySelectorAll('#fitRow [data-fit]')].map(x => Math.round(x.getBoundingClientRect().top))).size === 1, cards: [...document.querySelectorAll('#scrim .charcard .fig')].map(f => getComputedStyle(f).getPropertyValue('--c-top').trim()).join() }));
  await b.page.locator('#fitRow [data-fit="team"]').click(); await run(b.page, 100);
  const fitToast = await b.page.evaluate(() => [(document.querySelector('.toast') || {}).textContent || '', JSON.parse(localStorage.getItem('rung.progress.v1')).fit]);
  check('the partner sheet has the outfits on one line: the open ones to wear, the rest showing their rung', fits.row === 'own:open ember:on team:Rung 30 mint:Rung 50 royal:Rung 70 gold:Rung 90' && fits.oneLine && fits.cards === '#FF7A2F,#FF7A2F,#FF7A2F,#FF7A2F,#FF7A2F,#FF7A2F' && fitToast[0] === 'The Team outfit unlocks when you climb rung 30.' && fitToast[1] === 'ember', [fits, fitToast]);
  await b.ctx.close();
  // a test is a challenge in Stats: it sets a best, counts for the day, and leaves the ladder alone
  const c = await open(URL, { state: Object.assign({}, seed, { rung: 6 }) });
  await c.page.locator('#nav [data-tab="stats"]').click(); await run(c.page, 100);
  await c.page.locator('#stats [data-test="plank"]').click(); await run(c.page, 300);
  const cs = await c.page.evaluate(() => ({ session: !document.getElementById('session').hidden, name: (document.querySelector('#session .s-name') || {}).textContent }));
  const end = await playThrough(c.page); await run(c.page, 1500);
  const cr = await c.page.evaluate(() => ({ eye: document.querySelector('#session .eyebrow').textContent, note: document.querySelector('#session .cue').textContent, next: document.querySelectorAll('#session [data-a="next"]').length, o: JSON.parse(localStorage.getItem('rung.progress.v1')) }));
  check('"Try" in Stats starts the test; it sets a best and counts for today, and the rung stays where it was', cs.session && end === 'close' && cr.eye === 'Plank' && /^A new best: 2\d sec\.$/.test(cr.note) && cr.next === 0 && cr.o.rung === 6 && cr.o.pb.plank >= 20 && cr.o.streak === 5 && cr.o.xp === 320 + 40, [cs, cr.eye, cr.note, cr.o.rung, cr.o.pb, cr.o.streak, cr.o.xp]);
  await c.page.locator('#session [data-a="close"]').click(); await run(c.page, 400);
  await c.page.locator('#nav [data-tab="stats"]').click(); await run(c.page, 100);
  check('and Stats then offers to beat it', (await c.page.locator('#stats [data-test="plank"]').textContent()) === 'Beat it' && /^2\d sec$/.test(await c.page.locator('#stats .pbrow:has([data-test="plank"]) b').textContent()));
  // tabs come in from the side you went to
  const dirs = [];
  for (const tab of ['you', 'ladder', 'today']) { await c.page.locator('#nav [data-tab="' + tab + '"]').click(); await run(c.page, 60); dirs.push(await c.page.evaluate(x => document.getElementById('tab-' + x).className.replace('tab', '').trim(), tab)); }
  check('a tab slides in from the side you moved toward', dirs.join() === 'from-r,from-l,from-r', dirs);
  await c.ctx.close();
  // turning the Time dial changes what the workout pays
  const d = await open(URL, { state: Object.assign({}, seed, { rung: 6 }) });
  const x0 = await d.page.locator('#todayBtn').getAttribute('data-xp');
  await step(d.page, 'time', 1, 3);
  const x1 = await d.page.evaluate(() => [document.getElementById('todayBtn').dataset.xp, +(document.getElementById('tSum').textContent.match(/(\d+) min/) || [])[1]]);
  check('a longer workout pays more: the number on Start follows the Time dial', x1[0] === '+' + x1[1] * 10 + ' XP' && parseInt(x1[0].slice(1), 10) > parseInt(x0.slice(1), 10), [x0, x1]);
  await d.ctx.close();

  // setup fills the screen, each answer is a tile with a picture, and the partner runs to the next mark
  const s = await open(URL, { follow: true });
  await run(s.page, 300); await still(s.page, 500);
  const lay = page => page.evaluate(() => { const sh = document.querySelector('#scrim .sheet'), app = document.getElementById('app').getBoundingClientRect(), r = sh.getBoundingClientRect(), pane = sh.querySelector('.ci-pane'), tiles = [...pane.querySelectorAll('.opt.tile, .charcard, .lvgrid li')], foot = pane.querySelector('.ci-foot').getBoundingClientRect(), tb = tiles.map(x => x.getBoundingClientRect());
    return { full: Math.round(r.height) === Math.round(app.height) && Math.round(r.top) === Math.round(app.top), tiles: tiles.length, area: Math.round(tb.reduce((a, b) => a + b.width * b.height, 0) / (app.width * app.height) * 100), gap: Math.round(foot.top - Math.max(...tb.map(b => b.bottom))), over: pane.scrollHeight - pane.clientHeight, pics: tiles.filter(x => x.querySelector('svg, .qdots i, .qweek i')).length, run: (function () { const r = document.getElementById('ciRun'), m = (r.style.translate || '').match(/^(-?[\d.]+)px/); return m ? Math.round(parseFloat(m[1]) / r.parentNode.clientWidth * 100) + '%' : ''; })(), fig: (document.querySelector('#ciRun svg') || { getAttribute() { return ''; } }).getAttribute('data-fig') || (document.querySelector('#ciRun .fig') ? 'fig' : ''), ghosts: document.querySelectorAll('.ci-ghost').length, on: sh.querySelectorAll('.ci-dots i.on').length }; });
  let v = await lay(s.page);
  check('setup takes the whole screen; the six partners fill it, with the partner on the track at the first mark', v.full && v.tiles === 6 && v.area >= 38 && v.over <= 0 && v.pics === 6 && v.run === '5%' && v.on === 1, v);
  await s.page.locator('#scrim .charcard[data-c="kit"]').click(); await run(s.page, 60);
  const mid = await s.page.evaluate(() => ({ ghosts: document.querySelectorAll('.ci-ghost').length, inert: (document.querySelector('.ci-ghost') || {}).inert === true, left: (function () { const r = document.getElementById('ciRun'), m = (r.style.translate || '').match(/^(-?[\d.]+)px/); return m ? Math.round(parseFloat(m[1]) / r.parentNode.clientWidth * 100) + '%' : ''; })(), inScrim: document.querySelectorAll('#scrim .charcard').length, pane: document.querySelector('#scrim .ci-pane').className }));
  check('an answer sends the partner to the next mark while the old question slides away where it cannot be tapped', mid.ghosts === 1 && mid.inert && mid.left === '15%' && mid.inScrim === 0 && /in-r/.test(mid.pane), mid);
  await still(s.page, 900); v = await lay(s.page);
  check('the goal: eight tiles (0.25.2) that fill the screen, each with its sign; under them only the Next row; the old question is gone', v.tiles === 8 && v.pics === 8 && v.area >= 45 && v.gap <= 76 && v.over <= 0 && v.ghosts === 0 && v.on === 2, v);
  await s.page.locator('#scrim [data-goal="habit"]').click(); await run(s.page, 60); await s.page.locator('#scrim [data-a="next"]').click(); await run(s.page, 60); await still(s.page, 900);
  const seen = [];
  for (const ans of [1, 1, 1, 1, 0]) { v = await lay(s.page); seen.push(v.tiles + ':' + v.pics + ':' + (v.area >= 45) + ':' + (v.gap <= 12) + ':' + (v.over <= 0)); await s.page.locator('#scrim .opt[data-v="' + ans + '"]').click(); await run(s.page, 60); await still(s.page, 700); }
  check('every question: its answers are tiles that take the room, each with a picture of what it means', seen.join(' ') === '4:4:true:true:true 4:4:true:true:true 4:4:true:true:true 4:4:true:true:true 2:2:true:true:true', seen);
  v = await lay(s.page);
  const res2 = await s.page.evaluate(() => ({ h1: document.querySelector('#scrim .h1').textContent, figs: document.querySelectorAll('#scrim .lvgrid .qfig svg').length, jump: document.querySelector('#scrim .ci-jump').innerText.replace(/\n+/g, ':'), run: (function () { const r = document.getElementById('ciRun'), m = (r.style.translate || '').match(/^(-?[\d.]+)px/); return m ? Math.round(parseFloat(m[1]) / r.parentNode.clientWidth * 100) + '%' : ''; })() }));
  check('the result shows the partner doing each area’s move at your level, and the partner has reached the last mark', /where you are right now/.test(res2.h1) && res2.figs === 4 && res2.jump === 'Jumping:Fine' && res2.run === '75%' && v.over <= 0 && v.ghosts === 0, [res2, v]);
  const bkv = () => s.page.evaluate(() => ({ pane: document.querySelector('#scrim .ci-pane').className, back: document.getElementById('ciRun').classList.contains('back'), left: (function () { const r = document.getElementById('ciRun'), m = (r.style.translate || '').match(/^(-?[\d.]+)px/); return m ? Math.round(parseFloat(m[1]) / r.parentNode.clientWidth * 100) + '%' : ''; })() }));
  await s.page.locator('#scrim [data-a="back"]').click(); await run(s.page, 60); const bk1 = await bkv(); await still(s.page, 500);
  await s.page.locator('#scrim [data-a="back"]').click(); await run(s.page, 60); const bk2 = await bkv();
  check('Back slides the other way, and the partner runs back facing the way it goes', /in-l/.test(bk1.pane) && bk1.back && bk1.left === '65%' && /in-l/.test(bk2.pane) && bk2.back && bk2.left === '55%', [bk1, bk2]);
  await s.ctx.close();
  // a short phone: it still fits
  const sm = await open(URL, { follow: true, viewport: { width: 375, height: 548 } });
  await run(sm.page, 300); await still(sm.page, 500);
  const fit = [];
  fit.push((await lay(sm.page)).over); await sm.page.locator('#scrim .charcard[data-c="kit"]').click(); await run(sm.page, 60); await still(sm.page, 600);
  fit.push((await lay(sm.page)).over); await sm.page.locator('#scrim [data-goal="habit"]').click(); await run(sm.page, 60); await sm.page.locator('#scrim [data-a="next"]').click(); await run(sm.page, 60); await still(sm.page, 600);
  for (const ans of [1, 1, 1, 1, 0]) { fit.push((await lay(sm.page)).over); await sm.page.locator('#scrim .opt[data-v="' + ans + '"]').click(); await run(sm.page, 60); await still(sm.page, 500); }
  fit.push((await lay(sm.page)).over);
  check('375 by 548: every step of setup fits without scrolling', fit.every(x => x <= 0), fit);
  await sm.ctx.close();
}
}
// ---------- 0.17.0: a test taken in setup becomes the baseline; "Want more?" before the cool-down ----------
{
  const adv = async (page, stopAt) => { for (let g = 0; g < 900; g++) { const st = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return 'closed'; for (const a of ['more', 'feelsave', 'close', 'start', 'done', 'counted', 'savecount', 'stophold', 'skiprest']) if (q('[data-a="' + a + '"]')) return a; return ''; }); if (st === stopAt || st === 'closed' || st === 'close' || st === 'feelsave') return st; if (st && st !== 'more') await page.locator('#session [data-a="' + st + '"]').first().click(); await run(page, 1200); } return 'guard'; };
  const a = await open(URL, { follow: true });
  await run(a.page, 300);
  await a.page.locator('#scrim .charcard[data-c="bolt"]').click(); await run(a.page, 150);
  await a.page.locator('#scrim [data-goal="strong"]').click(); await run(a.page, 150); await a.page.locator('#scrim [data-a="next"]').click(); await run(a.page, 150);
  for (const v of [1, 1, 1, 1, 0]) { await a.page.locator('#scrim .opt[data-v="' + v + '"]').click(); await run(a.page, 150); }
  const robot = await a.page.evaluate(() => ({ bot: document.querySelectorAll('#scrim .qfig .c-bot').length, ant: document.querySelectorAll('#scrim .qfig .c-ant').length }));
  check('Bolt is a robot: a square head with an antenna on every figure', robot.bot >= 4 && robot.ant >= 4, robot);
  await a.page.locator('#scrim [data-test="wallsit"]').click(); await run(a.page, 500);
  const inTest = await a.page.evaluate(() => !document.getElementById('session').hidden && document.getElementById('scrim').hidden);
  const end = await playThrough(a.page, { dwell: 9000 });
  if (await a.page.locator('#session [data-a="close"]').count()) { await a.page.locator('#session [data-a="close"]').click(); } await run(a.page, 600);
  const back = await a.page.evaluate(() => { const o = JSON.parse(localStorage.getItem('rung.progress.v1')), s = document.querySelector('#scrim .sheet'); return { sheet: !!s && /where you are right now/.test(s.querySelector('.h1').textContent), chip: s ? s.querySelector('[data-test="wallsit"]').textContent : '', base: o.base.wallsit, pb: o.pb.wallsit, setup: o.setup, rung: o.rung }; });
  check('a test taken from the result page runs at once and comes back there with the number logged as best and as baseline', inTest && end === 'close' && back.sheet && back.base > 0 && back.base === back.pb && /^\d+ secRetest$/.test(back.chip) && back.setup === 1 && back.rung === 0, [end, back]);
  await a.page.locator('#scrim [data-a="next"]').click(); await run(a.page, 300); await a.page.locator('#scrim [data-a="later"]').click(); await run(a.page, 300);
  await a.page.locator('#nav [data-tab="stats"]').click(); await run(a.page, 200);
  const row = await a.page.evaluate(() => [...document.querySelectorAll('#stats .pbrow')].map(r => r.querySelector('.pbn').textContent).join(' | '));
  check('Stats shows the baseline beside the best', new RegExp('Wall sitBaseline ' + back.base + ' sec').test(row) && (await ls(a.page)).setup === 0, row);
  await a.ctx.close();
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 3, streak: 0, xp: 100, sessions: 3, seenPlans: true, goal: 'strong', char: 'rio', lv: L(1) };
  const b = await open(URL, { follow: true, prep: true, dials: false, state: seed });
  await run(b.page, 200); await b.page.locator('#todayBtn').click(); await run(b.page, 300);
  const got = await adv(b.page, 'more');
  const pre = await b.page.evaluate(() => ({ segs: document.querySelectorAll('#sSegs i').length, acts: [...document.querySelectorAll('#sActions [data-a]')].map(x => x.dataset.a).join(','), n: document.querySelector('#doseN').textContent }));
  check('on the rest before the cool-down, "Want more?" sits above Skip', got === 'more' && pre.acts === 'more,skiprest,backstep,how', [got, pre]);
  await b.page.locator('#session [data-a="more"]').click(); await run(b.page, 4000);
  const sh = await b.page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { h1: s.querySelector('.h1').textContent, subs: s.querySelectorAll('.sub').length, parts: [...s.querySelectorAll('[data-f]')].map(x => x.textContent).join('|'), mins: [...s.querySelectorAll('[data-m]')].map(x => x.textContent).join('|'), held: document.querySelector('#doseN').textContent }; });
  check('it asks only the body part and how much more, with legs three ways, and the rest waits meanwhile', sh.h1 === 'Want more?' && sh.subs === 0 && sh.parts === 'Full body|Upper body|Push|Pull|All legs|Front legs|Back legs|Core|Abs|Arms' && sh.mins === '5 min|10 min|15 min' && sh.held === pre.n, sh);
  await b.page.locator('#scrim [data-f="quads"]').click(); await run(b.page, 60); await b.page.locator('#scrim [data-m="10"]').click(); await run(b.page, 60);
  await b.page.locator('#scrim [data-a="add"]').click(); await run(b.page, 400);
  const post = await b.page.evaluate(() => ({ segs: document.querySelectorAll('#sSegs i').length, rest: document.querySelectorAll('#session .resttake').length, sheet: !document.getElementById('scrim').hidden, paused: document.getElementById('session').classList.contains('paused') }));
  check('Add it (0.25.4; the button said Keep going, which is now only the button that resumes a held workout) adds the block there and goes straight into it', post.segs > pre.segs + 3 && post.rest === 0 && !post.sheet && !post.paused, [pre.segs, post]);
  let e2 = await adv(b.page, 'more'); if (e2 === 'more') { await b.page.locator('#session [data-a="skiprest"]').click(); await run(b.page, 400); e2 = await adv(b.page, 'zz'); }
  const fin = await ls(b.page);
  check('the cool-down still follows; asking for more is logged as too easy (two notches up) and the last question is skipped; the extra minutes earn XP', e2 === 'close' && Math.abs(fin.intensity - 1.2) < 1e-9 && fin.rung === 4 && fin.xp >= 100 + 150, [e2, fin.intensity, fin.rung, fin.xp]);
  await b.ctx.close();
}
// ---------- 0.18.0: Moves and Playlist open in the tile's place; summit looks; praise before the cool-down; the logo keeps its gray rungs ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 3, streak: 0, xp: 100, sessions: 3, seenPlans: true, goal: 'strong', char: 'rio', lv: L(1) };
  const a = await open(URL, { follow: true, prep: true, dials: false, state: seed });
  await run(a.page, 200);
  const pan = () => a.page.evaluate(() => { const sc = document.getElementById('scrim'), c = document.getElementById('todayCard').getBoundingClientRect(), b = document.getElementById('todayBtn').getBoundingClientRect(); if (sc.hidden) return { open: false }; const s = sc.firstChild.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { open: true, panel: sc.classList.contains('panel'), kind: sc.dataset.kind, over: Math.abs(s.left - c.left) < 1.5 && Math.abs(s.top - c.top) < 1.5 && Math.abs(s.width - c.width) < 1.5, live: !!hit && !!hit.closest('#todayBtn'), mix: document.getElementById('mixBtn').getAttribute('aria-pressed'), mus: document.getElementById('musicBtn').getAttribute('aria-pressed') }; });
  await a.page.locator('#mixBtn').click(); await run(a.page, 300); await still(a.page, 350); const p1 = await pan();
  check('Moves opens in the tile’s own place, as a tab: no sheet over the page, and the page under it stays live', p1.open && p1.panel && p1.kind === 'moves' && p1.over && p1.live && p1.mix === 'true' && p1.mus === 'false', p1);
  await a.page.locator('#mixBtn').click(); await run(a.page, 300); const p1b = await pan();
  check('the same tab closes it, and the workout is back in the tile', !p1b.open && !(await a.page.locator('#todayCard').isHidden()) && (await a.page.locator('#mixBtn').getAttribute('aria-pressed')) === 'false', p1b);
  await a.page.locator('#musicBtn').click(); await run(a.page, 300); await still(a.page, 350); const p2 = await pan();
  const full = await a.page.evaluate(() => { const s = document.querySelector('#scrim .sheet').getBoundingClientRect(), ap = document.getElementById('app').getBoundingClientRect(); return { w: Math.round(s.width - ap.width), h: Math.round(s.height - ap.height), line: /press play/i.test(document.querySelector('#scrim .sheet').textContent), fig: !!document.querySelector('#scrim #muFig svg') }; });
  check('Playlist is its own full screen since 0.25.0: not a tab over the tile, no instruction line, the partner moving in the middle', p2.open && !p2.panel && p2.kind === 'music' && full.w === 0 && full.h === 0 && !full.line && full.fig, [p2, full]);
  await a.page.locator('#scrim [data-a="x"]').click(); await run(a.page, 300); const p3 = await pan();
  check('Done closes it, and the workout is back in the tile', !p3.open && !(await a.page.locator('#todayCard').isHidden()) && (await a.page.locator('#musicBtn').getAttribute('aria-pressed')) === 'false', p3);
  await a.page.locator('#tuneRow').click(); await run(a.page, 200); await a.page.locator('#mixBtn').click(); await run(a.page, 300); await still(a.page, 350);
  const p4 = await a.page.evaluate(() => { const sc = document.getElementById('scrim'), s = sc.firstChild.getBoundingClientRect(), c = document.getElementById('console').getBoundingClientRect(); return { panel: sc.classList.contains('panel'), over: Math.abs(s.top - c.top) < 1.5, dials: JSON.parse(localStorage.getItem('rung.progress.v1')).dials }; });
  await a.page.locator('#mixBtn').click(); await run(a.page, 300);
  check('with the dials open the tab sits over the dials and leaves them as they were', p4.panel && p4.over && p4.dials === true && !(await a.page.locator('#console').isHidden()), p4);
  await a.page.locator('#tuneRow').click(); await run(a.page, 200);
  const logo = await a.page.evaluate(() => ({ gray: document.querySelectorAll('#brand .lgc .lm0').length, shown: [...document.querySelectorAll('#brand .lgc .lm0')].every(p => +getComputedStyle(p).opacity > .3) }));
  check('the horizontal logo keeps its gray rungs: in the R, the U and the G', logo.gray === 3 && logo.shown, logo);
  await a.page.locator('#brand').click(); await run(a.page, 300);
  const pg1 = await a.page.evaluate(() => ({ n: document.querySelectorAll('#scrim .hue').length, pager: document.querySelector('#scrim #huePg').textContent }));
  await a.page.locator('#scrim #huePg').click(); await run(a.page, 100);
  const pg2 = await a.page.evaluate(() => ({ h: document.querySelector('#scrim .h1').textContent, looks: [...document.querySelectorAll('#scrim .hue.look')].map(b => b.textContent + (b.classList.contains('locked') ? '*' : '')).join('|'), grad: [...document.querySelectorAll('#scrim .hue.look i')].every(i => /gradient/.test(i.style.background)), gifts: [100, 150, 200, 300].map(n => window.RungCore.giftAt(n).join(':')).join(',') }));
  check('the color sheet has a second page of summit looks, locked until rungs 100, 150, 200 and 300', pg1.n === 6 && pg1.pager === 'Summit looks, from rung 100' && pg2.h === 'Summit looks' && pg2.looks === 'Chrome · rung 100*|Rung · rung 150*|Platinum · rung 200*|Aurora · rung 300*' && pg2.grad && pg2.gifts === 'hue:chrome,hue:rung,hue:platinum,hue:aurora', [pg1, pg2]);
  await a.ctx.close();
  const b = await open(URL, { follow: true, prep: true, dials: false, state: Object.assign({}, seed, { rung: 150, hue: 'rung' }) });
  await run(b.page, 200);
  const worn = await b.page.evaluate(() => ({ bg: getComputedStyle(document.getElementById('todayBtn')).backgroundImage, acc: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), hue: document.documentElement.dataset.hue }));
  check('a summit look, once open, dresses the main button in its gradient', /gradient/.test(worn.bg) && worn.acc === '#9B6DFF' && worn.hue === 'rung', worn);
  await b.page.locator('#todayBtn').click(); await run(b.page, 300);
  let praise = '', nextSeen = 0;
  for (let g = 0; g < 900; g++) { const st = await b.page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return { a: 'closed' }; const pr = q('.rt-praise'); for (const x of ['more', 'feelsave', 'close', 'start', 'done', 'counted', 'savecount', 'stophold', 'skiprest']) if (q('[data-a="' + x + '"]')) return { a: x, pr: pr ? pr.textContent : '', nx: !!q('.rt-next .stage svg') }; return { a: '' }; }); if (st.nx) nextSeen++; if (st.a === 'more') { praise = st.pr; break; } if (st.a === 'closed' || st.a === 'close' || st.a === 'feelsave') break; if (st.a) await b.page.locator('#session [data-a="' + st.a + '"]').first().click(); await run(b.page, 1200); }
  check('before the cool-down the rest opens with what was done, as a count, in place of praise picked at random (0.25.4)', /^(All \d+ (moves|rounds) done|\d+ of \d+ moves done)$/.test(praise) && nextSeen >= 1, [praise, nextSeen]);
  await b.ctx.close();
}
// ---------- 0.19.0: the program (today's length, Customize and back, goal-set rests) and the branded cards ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 3, streak: 0, xp: 100, sessions: 3, seenPlans: true, goal: 'lean', char: 'rio', lv: L(1), mode: 'program', program: { mins: 0 }, prep: { warm: 60, cool: 30 } };
  const a = await open(URL, { follow: true, prep: true, program: true, dials: false, state: seed });
  await run(a.page, 200);
  const chips = () => a.page.evaluate(() => [...document.querySelectorAll('#tChips .tchip2')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' '));
  const c0 = await chips(), sum0 = await a.page.locator('#tSum').textContent();
  await a.page.locator('#tChips [data-m="3"]').click(); await run(a.page, 150);
  const o1 = await ls(a.page), sum1 = await a.page.locator('#tSum').textContent();
  check('on the program, Today has one control: today’s length. Three minutes today changes today and leaves the program alone', /\*/.test(c0) && (await chips()) === '3* 5 10 15 20 30' && /3 min$/.test(sum1) && sum1 !== sum0 && o1.today.mins === 3 && o1.tune.mins === 0 && o1.mode === 'program' && await a.page.locator('#console').isHidden(), [c0, sum0, sum1, o1.today, o1.tune]);
  const tomorrow = await a.page.evaluate(() => { const C = window.RungCore, o = JSON.parse(localStorage.getItem('rung.progress.v1')); o.today.d = '2026-12-06'; return C.buildPlan(C.normalize(o), 4, true).mins; });
  check('the change is for that day only: with another date the program’s own length is back', tomorrow > 3, tomorrow);
  const rests = await a.page.evaluate(() => { const C = window.RungCore, o = JSON.parse(localStorage.getItem('rung.progress.v1')); return ['strong', 'lean', 'feel', 'habit', 'weight', 'stress', 'health', 'back'].map(g => C.buildPlan(C.normalize(Object.assign({}, o, { goals: [g] })), 4, true).rest).join(','); });
  check('the goal sets the rests: shorter to get in shape, longer to feel better; each newer reason rests like the kind of workout it makes', rests === '10,8,15,10,8,15,15,10', rests);
  await a.page.locator('#modeBtn').click(); await run(a.page, 150);
  await a.page.locator('#tuneRow').click(); await run(a.page, 150); await step(a.page, 'time', 1); await run(a.page, 300);
  const o2 = await ls(a.page);
  await a.page.locator('#modeBack').click(); await run(a.page, 200);
  const o3 = await ls(a.page);
  check('Customize opens the tabs and its changes stick; "Back to my program" puts the program’s settings back', o2.mode === 'custom' && o2.tune.mins > 0 && o3.mode === 'program' && o3.tune.mins === 0 && o3.tune.focus === 'auto' && !(await a.page.locator('#progRow').isHidden()) && await a.page.locator('#tuneRow').isHidden() && await a.page.locator('#mixBtn').isHidden() && !(await a.page.locator('#musicBtn').isHidden()), [o2.tune, o3.tune]);
  await a.page.locator('#todayBtn').click(); await run(a.page, 60);
  const words = [], card = () => a.page.evaluate(() => { const c = document.getElementById('sCard'); return c.hidden ? '' : c.dataset.word + '|' + c.querySelectorAll('.bw path').length + '|' + getComputedStyle(c).pointerEvents; });
  const first = await card();
  for (let g = 0; g < 900; g++) { const w = (await card()).split('|')[0]; if (w && words[words.length - 1] !== w) words.push(w); const st = await a.page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return 'closed'; for (const x of ['feelsave', 'close', 'start', 'done', 'counted', 'savecount', 'stophold', 'skiprest']) if (q('[data-a="' + x + '"]')) return x; return ''; }); if (st === 'closed' || st === 'close') break; if (st) await a.page.locator('#session [data-a="' + st + '"]').first().click(); await run(a.page, 400); }
  check('branded cards mark the start, the warm-up, the cool-down and the end, drawn in the logo’s lettering, and never block a tap', first === "LET'S BEGIN|10|none" && words.join(' > ') === "LET'S BEGIN > WARM UP > COOL DOWN > DONE", [first, words]);
  await a.ctx.close();
}
// ---------- 0.20.0: favorites. "Addy's favorite" runs as its video does: pairs with no rest inside them, both legs, a finisher ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 3, streak: 2, lastDone: '2026-12-06', xp: 120, sessions: 4, seenPlans: true, char: 'rio', lv: L(1), mode: 'program', program: { mins: 0 } };
  const a = await open(URL, { follow: true, prep: true, program: true, dials: false, state: seed });
  await run(a.page, 200);
  const plan = await a.page.evaluate(() => {
    const C = window.RungCore, rt = C.ROUTINES[0], p = C.routinePlan(rt, C.normalize({ placed: true, prep: { warm: 30, cool: 0 } })), main = p.steps.filter(x => !x.part);
    const want = { neck: [['s', 'hd'], 6.5], torso: [['h', 's'], 17], ua1: [['s', 'e1'], 8.5], fa1: [['e1', 'w1'], 8.4], ua2: [['s', 'e2'], 8.5], fa2: [['e2', 'w2'], 8.4], th1: [['h', 'k1'], 13], sh1: [['k1', 'f1'], 13], th2: [['h', 'k2'], 13], sh2: [['k2', 'f2'], 13] }, bad = [];
    // A figure seen from the side has its limbs in the picture, so each keeps its true length. Seen from the front (0.25.1, the staggered squat to
    // squat) a limb that points at the viewer is drawn short, so there the rule is "never longer than true", measured from the shoulder and hip joints.
    const joint = (q, k) => k === 'th1' ? [q.h[0] - 2.6, q.h[1]] : k === 'th2' ? [q.h[0] + 2.6, q.h[1]] : k === 'ua1' ? [q.s[0] - 4.6, q.s[1] + .9] : k === 'ua2' ? [q.s[0] + 4.6, q.s[1] + .9] : null;
    main.forEach(x => { const fg = C.FIGS[x.mv.fig]; if (!fg) { bad.push('no figure ' + x.id); return; } fg.kf.forEach((q, i) => { for (const k in want) { const A = (fg.front && joint(q, k)) || q[want[k][0][0]], B = q[want[k][0][1]], d = Math.hypot(A[0] - B[0], A[1] - B[1]); if (fg.front ? d - want[k][1] > 1.2 : Math.abs(d - want[k][1]) > 1.2) bad.push(x.id + ' kf' + i + ' ' + k + ' ' + d.toFixed(1)); } }); });
    const pairs = []; for (let i = 0; i + 1 < main.length - 3; i += 2) pairs.push(main[i].id + '>' + main[i + 1].id + ':' + main[i].amt + '/' + main[i + 1].amt + (main[i].chain && !main[i + 1].chain ? '' : ' BADCHAIN') + (main[i].side || '') + (main[i + 1].side || ''));
    const keep = C.normalize({ favs: { addy: 3, nope: 9, bad: -2 } }).favs;
    return { id: rt.id, name: rt.name, n: main.length, pairs: pairs.join(' '), fin: main.slice(-3).map(x => x.id + ':' + x.amt + (x.chain ? '+' : '')).join(' '), mins: p.mins, rest: p.rest, warm: p.steps[0].part, bad, inMix: main.filter(x => C.MIX[x.id]).length, keep: JSON.stringify(keep), xp: C.xpFull(p, 0, false), gear: main.filter(x => x.g).length, one: JSON.stringify(C.gearShapes('db1', C.FIGS.stag.kf[0], false).length) + '/' + C.gearShapes('db', C.FIGS.stag.kf[0], false).length };
  });
  const wantPairs = 'hesq2>hesq15:50/50 hesq2>hesq15:50/50 slunge2>flunge:50/50LL slunge2>flunge:50/50RR hesq1>hesqh:50/50 hesq1>hesqh:50/50 calfr>calfp:50/50 calfr>calfp:50/50 wscalf>wshold:50/50 wscalf>wshold:50/50 stagsq>stag:50/50LL stagsq>stag:50/50RR hesqp>hesqph:50/50 hesqp>hesqph:50/50 bulg1>slunge:50/50LL bulg1>slunge:50/50RR bulgp>bulgpl:50/50LL bulgp>bulgpl:50/50RR';
  check('Addy’s favorite is the workout as listed: nine pairs, each twice, 50 seconds a move, one-leg pairs left then right', plan.id === 'addy' && plan.name === 'Addy’s favorite' && plan.n === 39 && plan.pairs === wantPairs, plan.pairs);
  check('it ends on the 30/30/30 finisher, run straight through', plan.fin === 'hesq2:30+ hesq1h:30+ hesqpl:30', plan.fin);
  check('about 40 minutes, with 20 seconds between pairs once the count-in is added (17 + 3)', plan.mins >= 38 && plan.mins <= 42 && plan.rest === 17 && plan.warm === 'warm', [plan.mins, plan.rest, plan.warm]);
  check('every one of its moves has a figure with true limb lengths, and none can turn up in a mix', plan.bad.length === 0 && plan.inMix === 0, plan.bad.slice(0, 6));
  check('one dumbbell draws one, two draw two; the count of finishes is kept, and only for favorites that exist', plan.one === '1/2' && plan.keep === '{"addy":3}' && plan.xp === plan.mins * 10, [plan.one, plan.keep, plan.xp]);
  const heel = await a.page.evaluate(() => { const C = window.RungCore, shoe = pose => { const h = document.createElement('div'); h.style.cssText = 'position:absolute;left:0;top:0;width:168px;height:132px'; h.innerHTML = C.figMarkup('calf', pose, null, '', null, {}); document.body.appendChild(h); const els = [...h.querySelectorAll('.live .c-shoe')], bb = els[els.length - 1].getBBox(); h.remove(); return { top: bb.y, bottom: bb.y + bb.height }; }; return { up: shoe(C.FIGS.calf.kf[1]), flat: shoe(C.FIGS.calf.kf[0]), ankle: C.FIGS.calf.kf[1].f1[1], keeps: !!C.flipPose(C.FIGS.calf.kf[1], false).tp, block: /class="prop blk"/.test(C.FIGS.hesq.props) }; });
  check('up on the toes the heel rises and the ball of the foot stays on the floor; heel-elevated squats stand on a block', heel.ankle < 70 && heel.up.bottom > 73 && heel.up.bottom < 75.3 && heel.flat.bottom > 73 && heel.flat.bottom < 75.3 && heel.up.top < heel.flat.top - 1.5 && heel.keeps && heel.block, heel);
  await a.page.locator('#buddy').click(); await run(a.page, 300);
  const card = await a.page.evaluate(() => { const f = document.querySelector('#you .fav'), r = f.getBoundingClientRect(); return { text: f.innerText.replace(/\n+/g, ' | '), fig: !!f.querySelector('.fav-fig svg'), inView: r.bottom < innerHeight - 60, h2: [...document.querySelectorAll('#you .h2')].map(h => h.textContent).slice(0, 2).join(',') }; });
  check('the You page has Favorites, in the first screen, with the workout on a card', card.h2 === 'Favorites,Last four weeks' && /^Addy’s favorite \| Leg day, \d\d min$/.test(card.text) && card.fig && card.inView, card);
  await a.page.locator('#you .fav').click(); await run(a.page, 300);
  const sheet = await a.page.evaluate(() => { const s = document.querySelector('.sheet'), go = s.querySelector('[data-a="go"]'), r = go.getBoundingClientRect(), src = s.querySelector('a.fv-src'); return { kind: document.getElementById('scrim').dataset.kind, h: s.querySelector('.h1').textContent, need: [...s.querySelectorAll('.fv-need span')].map(x => x.textContent).join('|'), go: go.textContent, goSeen: r.bottom < innerHeight, rows: s.querySelectorAll('.fv-list li').length, href: src.getAttribute('href'), by: src.innerText.replace(/\n+/g, ' | '), cap: s.querySelector('#fvCap b').textContent, fig: !!s.querySelector('#fvFig svg'), on: [...s.querySelectorAll('.fv-list li')].findIndex(l => l.classList.contains('on')) }; });
  check('its sheet shows what to have at hand and Start without scrolling', sheet.kind === 'fav' && sheet.h === 'Addy’s favorite' && sheet.need === '2 dumbbells|A chair|A wall|A block or thick book' && /^Start workout\+\d+ XP$/.test(sheet.go) && sheet.goSeen, sheet);
  check('and under that the nine pairs and the finisher, with the workout credited to its maker and linked to her video', sheet.rows === 10 && sheet.href === 'https://youtu.be/pNqJ3ZAU178' && /^By Caroline Girvan \| EPIC III, Day 11\. Watch her video$/.test(sheet.by), [sheet.rows, sheet.href, sheet.by]);
  await run(a.page, 2800 * 2 + 200);
  const cyc = await a.page.evaluate(() => ({ cap: document.querySelector('#fvCap b').textContent, on: [...document.querySelectorAll('.fv-list li')].findIndex(l => l.classList.contains('on')) }));
  check('the figure on the sheet goes through the workout a move at a time, and the list marks the pair it is on', sheet.cap === 'Heel-elevated squat' && sheet.fig && sheet.on === 0 && cyc.cap === 'Static lunge' && cyc.on === 1, [sheet.cap, cyc]);
  await a.page.locator('.sheet [data-a="go"]').click(); await run(a.page, 200);
  const at = () => a.page.evaluate(() => { const q = s => document.querySelector('#session ' + s), t = e => e ? e.textContent.trim() : ''; if (document.getElementById('session').hidden) return { closed: true }; return { count: t(document.getElementById('sCount')), name: t(q('.s-name:not(.vh)')), pills: [...document.querySelectorAll('#session .sides b')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')).join('+'), n: t(q('#doseN')), u: t(q('#doseU')), then: (q('.then') ? q('.then').innerText.replace(/\n+/g, ' ') : ''), next: [...document.querySelectorAll('#session .rt-next p')].map(p => p.textContent.trim()).join(' '), rest: !!q('.resttake'), reward: !!q('.rewtop'), btns: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(','), trail: t(q('#trail .tc b')), parts: document.querySelectorAll('#trail > *').length, long: !!q('#trail.long'), tw: q('#trail') ? q('#trail').scrollWidth - q('#trail').clientWidth : 0 }; });
  const s0 = await at();
  await a.page.locator('#session [data-a="start"]').click(); await run(a.page, 3000 + 30000 + 500);
  const r1 = await at(); await run(a.page, 17000 + 3000 + 2000);
  const m1 = await at(); await run(a.page, 48000 + 1500);
  const m2 = await at(); await run(a.page, 2000 + 5000);
  const m2b = await at();
  check('it opens on the warm-up and waits for one tap; from then on it runs itself', s0.count === '1/41' && s0.btns === 'start,music,how,skip' && r1.rest && /Heel-elevated squat\s*50 sec, 2 dumbbells/.test(r1.next) && m1.name === 'Heel-elevated squat' && m1.u === 'seconds left' && +m1.n === 48, [s0, r1.next, m1]);
  check('a move says what is in the hands, and the first of a pair says what follows it', m1.pills === '2 dumbbells*' && /^Then, no rest 1½-rep squat Bodyweight$/.test(m1.then) && m1.trail === 'Pair 1', [m1.pills, m1.then, m1.trail]);
  check('the second move of a pair starts as the first ends: no rest, no tap, three seconds to change over', !m2.rest && m2.name === '1½-rep squat' && m2.u === 'get set' && m2.pills === 'Bodyweight' && m2.then === '' && m2b.u === 'seconds left' && +m2b.n >= 43 && +m2b.n <= 47, [m2, m2b.n]);
  await run(a.page, 46000 + 500); const r2 = await at();
  check('after the pair comes the rest, 17 seconds before the count-in', r2.rest && r2.count === 'Rest' && /Heel-elevated squat/.test(r2.next), r2);
  // on to the first one-leg pair: through set 2 of pair 1, then pair 2 set 1 and into set 2
  await run(a.page, 17000 + 3000 + 50000 + 3000 + 50000 + 500); const r3 = await at();
  await run(a.page, 17000 + 3000 + 5000); const l1 = await at();
  await run(a.page, 45000 + 3000 + 50000 + 17000 + 3000 + 5000); const rr = await at();
  check('a one-leg pair names the leg: left for the first set, right for the second, and the rest before it says so', /Static lunge\s*50 sec, 2 dumbbells, left leg in front/.test(r3.next) && l1.pills === '2 dumbbells*+Left leg in front' && rr.name === 'Static lunge' && rr.pills === '2 dumbbells*+Right leg in front' && rr.trail === 'Pair 2', [r3.next, l1.pills, rr.pills]);
  check('the trail shows the pairs and the finisher as parts and stays inside the screen', rr.long && rr.parts >= 11 && rr.parts <= 13 && rr.tw <= 0, [rr.parts, rr.tw]);
  // leave before halfway: nothing to keep
  await a.page.locator('#sQuit').click(); await run(a.page, 300);
  const q1 = await a.page.evaluate(() => document.querySelector('.sheet').innerText.replace(/\n+/g, ' | '));
  check('leaving before halfway loses it, and the sheet says "workout", not "rung"', /^Leave this workout\? \| \d+ min to go\. \| Leaving loses this workout\. \| Keep going/.test(q1) && !/Finish here/.test(q1), q1);
  await a.page.locator('.sheet [data-a="x"]').click(); await run(a.page, 200);
  // run on past halfway (20 of the 39 moves), then finish there
  for (let g = 0; g < 2000; g++) { const s = await at(); if (s.closed || s.reward) break; if (!s.rest && /^2[4-9]\//.test(s.count) && s.u === 'seconds left') break; await run(a.page, 1000); }
  await a.page.locator('#sQuit').click(); await run(a.page, 300);
  const q2 = await a.page.evaluate(() => document.querySelector('.sheet').innerText.replace(/\n+/g, ' | '));
  await a.page.locator('.sheet [data-a="finish"]').click(); await run(a.page, 400);
  const e1 = await at(), o1 = await ls(a.page);
  check('past halfway it can be finished there: what was done counts, for part of the XP, and no rung moves', /You’re past halfway\. Finish here and what you did counts\./.test(q2) && e1.reward && o1.rung === 3 && o1.xp > 120 + 150 && o1.xp < 120 + 300 && o1.favs.addy === 1 && o1.streak === 3 && o1.sessions === 5, [q2, o1.rung, o1.xp, o1.favs, o1.streak]);
  const rew = await a.page.evaluate(() => document.querySelector('#sBody .eyebrow').textContent);
  await a.page.locator('#session [data-a="close"]').click(); await run(a.page, 300);
  await a.page.locator('#buddy').click(); await run(a.page, 300);
  const card2 = await a.page.evaluate(() => document.querySelector('#you .fav').innerText.replace(/\n+/g, ' | '));
  check('the end names the favorite, and its card counts the finish', rew === 'Addy’s favorite done' && /done 1 time$/.test(card2) && o1.hard && o1.hard.f === 'legs', [rew, card2, o1.hard]);
  await a.page.locator('#nav [data-tab="stats"]').click(); await run(a.page, 300);
  const stat = await a.page.evaluate(() => [...document.querySelectorAll('#stats .rows li span')].map(x => x.firstChild.textContent));
  check('all-time stats tell apart moves that share a name by what was held', stat.includes('Heel-elevated squat, 2 dumbbells') && stat.includes('Heel-elevated squat, 1 dumbbell') && stat.includes('Static lunge, 2 dumbbells') && new Set(stat).size === stat.length, stat);
  await a.ctx.close();
  // the whole workout, with rep counting off and on a small phone: it still runs itself, pays in full and leaves the ladder alone
  const b = await open(URL, { prep: true, program: true, dials: false, state: Object.assign({}, seed, { follow: false }), viewport: { width: 320, height: 568 } });
  await run(b.page, 200);
  await b.page.locator('#buddy').click(); await run(b.page, 300); await b.page.locator('#you .fav').click(); await run(b.page, 300);
  const seen = await b.page.evaluate(() => { const go = document.querySelector('.sheet [data-a="go"]').getBoundingClientRect(); return go.bottom < innerHeight && go.top > 0; });
  await b.page.locator('.sheet [data-a="go"]').click(); await run(b.page, 200);
  await b.page.locator('#session [data-a="start"]').click();
  let taps = 0, names = [], over = 0, maxParts = 0, lastName = '';
  const atb = () => b.page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return { closed: true }; const tr = q('#trail'), nm = q('.s-name:not(.vh)'); return { name: nm ? nm.textContent.trim() : '', rest: !!q('.resttake'), reward: !!q('.rewtop'), start: !!q('#sActions [data-a="start"]'), tw: tr ? tr.scrollWidth - tr.clientWidth : 0, parts: tr ? tr.children.length : 0, bw: document.getElementById('sBody').scrollWidth - document.getElementById('sBody').clientWidth }; });
  for (let g = 0; g < 4000; g++) { const s = await atb(); if (s.closed || s.reward) break; if (s.start) { taps++; await b.page.locator('#session [data-a="start"]').click(); } if (!s.rest && s.name && s.name !== lastName) { names.push(s.name); lastName = s.name; } if (s.rest) lastName = ''; over = Math.max(over, s.tw, s.bw); maxParts = Math.max(maxParts, s.parts); await run(b.page, 1000); }
  const o2 = await ls(b.page);
  check('with rep counting off and on a small phone it still runs itself from the first tap to the end', seen && taps === 0 && names.length === 41 && names[1] === 'Heel-elevated squat' && names[names.length - 2] === 'Squat pulses' && over <= 0, [seen, taps, names.length, over, maxParts]);
  check('finished whole it pays in full, counts for the day and the streak, and the ladder stays where it was', o2.xp === 120 + 400 && o2.rung === 3 && o2.streak === 3 && o2.favs.addy === 1 && o2.sessions === 5 && Math.round(o2.minutes) >= 39 && Math.round(o2.minutes) <= 41, [o2.xp, o2.rung, o2.streak, o2.favs, o2.minutes]);
  await b.ctx.close();
}
// ---------- 0.21.0: from Intermediate up a level sets effort: working amounts from the person's own results, max sets, Stop here ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, rung: 8, streak: 2, lastDone: '2026-12-06', xp: 300, sessions: 9, seenPlans: true, goal: 'strong', char: 'rio', mode: 'custom' };
  const a = await open(URL, { follow: true, prep: true, state: Object.assign({}, seed, { lv: L(3), pb: { pushup: 30, plank: 120 }, tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
  await run(a.page, 200);
  const r = await a.page.evaluate(() => {
    const C = window.RungCore, L = n => ({ push: n, legs: n, core: n, cardio: n }), mk = o => C.normalize(Object.assign({ v: 2, placed: true, based: true, rung: 8, goal: 'strong' }, o));
    const main = p => p.steps.filter(x => !x.part), sum = p => main(p).filter(x => x.kind === 'reps').reduce((t, x) => t + x.amt * (x.mv.each ? 2 : 1), 0);
    const low = [0, 1].map(l => C.buildPlan(mk({ lv: L(l) }), 9, true)).every(p => p.steps.every(x => !x.eff && !x.max));
    const p2 = C.buildPlan(mk({ lv: L(2) }), 9, true), p3 = C.buildPlan(mk({ lv: L(3) }), 9, true), p1 = C.buildPlan(mk({ lv: L(1) }), 9, true);
    const effOk = [p2, p3].every((p, k) => main(p).every(x => { const st = mk({ lv: L(k + 2) }), e = C.effortAmt(x.id, st, 1); return !!x.eff === !!e && (!e || x.amt === e); }));
    const db = C.buildPlan(mk({ lv: L(3), tune: { mins: 10, focus: 'full', gear: 'db', style: 'strength', seed: 0 } }), 9, true);
    const st30 = mk({ lv: L(3), pb: { pushup: 30, plank: 120, wallsit: 100 } });
    const from = ['pushup', 'decline', 'pike', 'plank', 'hollow', 'wallsit', 'jumpsquat'].map(id => id + ':' + C.workOf(id, st30)).join(' ');
    const own = C.workOf('pike', mk({ lv: L(3), pb: { pushup: 30 }, work: { pike: 17 } })), byLevel = [C.workOf('pike', mk({ lv: L(2) })), C.workOf('pike', mk({ lv: L(3) }))].join();
    const maxOf = p => p.steps.map((x, i) => x.max ? x.id + '@' + (p.steps.map(y => y.id).lastIndexOf(x.id) === i ? 'last' : 'NOTLAST') + (x.mv.each ? ' EACH' : '') : '').filter(Boolean);
    const fresh3 = maxOf(p3), T = 20800;
    const light = maxOf(C.buildPlan(mk({ lv: L(3), rung: 10, hard: { d: T, f: 'legs' } }), 11, true, T + 1)), gentle = maxOf(C.buildPlan(mk({ lv: L(3), goal: 'feel' }), 9, true));
    const short = maxOf(C.buildPlan(mk({ lv: L(3), tune: { mins: 3, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }), 9, true));
    const all = { pike: 12, decline: 12, closepush: 12, pushup: 12, ysup: 12, hollow: 40, plank: 60, legraise: 12, taps: 12, superman: 12, deadbug: 12, birddog: 12 };
    const mid = maxOf(C.buildPlan(mk({ lv: L(2), work: all }), 9, true)), adv = maxOf(C.buildPlan(mk({ lv: L(3), work: all }), 9, true));
    const feel = [C.effortAmt('pike', mk({ lv: L(3), work: { pike: 20 }, goal: 'strong' }), 1), C.effortAmt('pike', mk({ lv: L(3), work: { pike: 20 }, goal: 'feel' }), 1), C.effortAmt('pike', mk({ lv: L(3), work: { pike: 12 } }), 1.6), C.effortAmt('pike', mk({ lv: L(3), work: { pike: 12 } }), .6)];
    const keep = C.normalize({ work: { pike: 14, nope: 9, goblet: 12, plank: 9999 }, top: { pike: 19, nope: 3 } });
    let worst = 0, n = 0;
    for (const lvl of [2, 3]) for (const mins of C.TIMES) for (const f of C.FOCI.map(x => x[0])) for (const g of ['none', 'db']) for (const rung of [3, 9, 14, 19]) for (const pbv of [0, 30]) { const p = C.buildPlan(mk({ rung: rung - 1, lv: L(lvl), pb: pbv ? { pushup: pbv, plank: 90 } : {}, tune: { mins, focus: f, gear: g, style: 'strength', seed: 0 } }), rung, true); if (p.kind === 'coach') continue; n++; worst = Math.max(worst, Math.abs(p.mins - mins)); }
    return { low, effOk, sums: [sum(p1), sum(p2), sum(p3)], rounds: [p1.rounds, p2.rounds, p3.rounds], dbEff: main(db).filter(x => x.g && x.eff).length, dbAny: main(db).filter(x => x.g).length, from, own, byLevel, fresh3, light, gentle, short, mid, adv, feel, keep: JSON.stringify([keep.work, keep.top]), worst, n };
  });
  check('up to Beginner nothing changes: no working amounts and no max sets', r.low, r);
  check('from Intermediate up every bodyweight strength move is done at the person’s working amount; weights are left as written', r.effOk && r.dbAny > 0 && r.dbEff === 0, [r.effOk, r.dbAny, r.dbEff]);
  check('an Advanced push day now asks several times the reps of a Beginner one (' + r.sums.join(' / ') + ' reps a workout)', r.sums[2] > r.sums[1] && r.sums[1] > r.sums[0] && r.sums[2] >= 4 * r.sums[0] && r.rounds.join() === '1,2,3', [r.sums, r.rounds]);
  check('working amounts start from tested bests (30 push-ups, a 2-minute plank), a measured one wins, and with nothing tested the level sets them', r.from === 'pushup:20 decline:15 pike:12 plank:85 hollow:40 wallsit:70 jumpsquat:16' && r.own === 17 && r.byLevel === '5,11', [r.from, r.own, r.byLevel]);
  check('max sets: up to three a workout, always a move’s last set, never a move done a side at a time', r.fresh3.length === 3 && r.fresh3.every(x => /@last$/.test(x)), r.fresh3);
  check('none on a light day or for a gentle goal, one when the workout is under six minutes', r.light.length === 0 && r.gentle.length === 0 && r.short.length === 1, [r.light, r.gentle, r.short]);
  check('once every move is measured an Intermediate keeps one max set a workout and an Advanced keeps up to three', r.mid.length === 1 && r.adv.length === 3, [r.mid, r.adv]);
  check('a gentle goal eases the sets, and the intensity dial turns them up and down', r.feel[1] < r.feel[0] && r.feel[2] > 12 && r.feel[3] < 12, r.feel);
  check('saved working amounts and bests are kept only for moves that have them', r.keep === '[{"pike":14,"plank":600},{"pike":19}]', r.keep);
  check('with working amounts in place ' + r.n + ' timed workouts at Intermediate and Advanced still land within a minute of the dial', r.worst <= 1 && r.n > 2000, [r.worst, r.n]);
  // the session, counted by the app
  await a.page.locator('#todayBtn').click(); await run(a.page, 300);
  const at = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s), t = e => e ? e.textContent.trim() : ''; if (document.getElementById('session').hidden) return { closed: true }; return { name: t(q('.s-name:not(.vh)')), pill: t(q('#effort')), n: t(q('#doseN')), u: t(q('#doseU')), rest: !!q('.resttake'), next: [...document.querySelectorAll('#session .rt-next p')].map(p => p.textContent.trim()).join(' '), reward: !!q('.rewtop'), feel: !!q('.feelhead'), acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(','), cue: t(q('.cue')) }; });
  const B = (page, x) => page.locator('#session [data-a="' + x + '"]').first().click();
  const seenA = { pills: {}, stop: null, max: null, maxActs: '', nextMax: '', paused: null }; let did = {};
  for (let g = 0; g < 4000; g++) {
    const s = await at(a.page); if (s.closed || s.reward) break;
    if (s.feel) { await B(a.page, 'feelsave'); await run(a.page, 300); continue; }
    if (s.pill) seenA.pills[s.pill] = 1;
    if (s.rest && /All out/.test(s.next)) seenA.nextMax = s.next;
    if (!did.stop && s.name === 'Decline push-up' && /^of \d+$/.test(s.u) && +s.n === 6) { did.stop = 1; seenA.stop = { acts: s.acts, u: s.u }; await B(a.page, 'stop'); await run(a.page, 200); seenA.afterStop = (await at(a.page)).rest; continue; }
    if (/\bmaxdone\b/.test(s.acts)) { seenA.maxActs = s.acts; if (+s.n === 1) seenA.maxU = s.u; if (!did.hide && +s.n === 3) { did.hide = 1; await a.page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await run(a.page, 100); seenA.paused = await a.page.evaluate(() => document.getElementById('session').classList.contains('paused')); }
      const want = s.name === 'Pike push-up' ? 16 : 13; if (+s.n > want) { await B(a.page, 'maxdone'); await run(a.page, 200); continue; } }
    if (/\bstart\b/.test(s.acts) && !/pause/.test(s.acts)) await B(a.page, 'start');
    await run(a.page, 400);
  }
  const rwA = await a.page.evaluate(() => ({ chips: [...document.querySelectorAll('#rMax span')].map(x => x.textContent).join(' | '), note: document.querySelector('#sBody .cue').textContent }));
  const o1 = await ls(a.page);
  check('a working set says how much to leave (Advanced: one), and a count can be stopped where form goes', seenA.pills['Leave 1 in the tank'] === 1 && seenA.stop && seenA.stop.acts === 'slower,faster,stop,backstep,how,skip' && seenA.afterStop === true, seenA);
  check('the last set of a move is an all-out set (0.25.3: it was called "Max set" and "All you have", and named no number): the rest before it says so with the number and, since 0.25.4, the move’s cue; it counts up with one button to end it, and it cannot be held', /All out\. Aim past \d+ \S/.test(seenA.nextMax) && seenA.pills['All out'] === 1 && /^aim past \d+$/.test(seenA.maxU) && seenA.maxActs === 'slower,faster,maxdone,backstep,skip' && seenA.paused === false, seenA);
  check('the first max set on a move sets its working amount at three quarters of what they got, and keeps the best', o1.work.pike === 12 && o1.top.pike === 16 && o1.top.ysup === 13 && o1.work.ysup === 10, [o1.work, o1.top]);
  check('a set stopped early counts for what was done and asks for less next time (unless a max set then says more)', o1.totals.decline[0] >= 5 + 13 && o1.totals.decline[2] === 2 && o1.work.decline === 10, [o1.totals.decline, o1.work.decline]);
  check('the reward shows the all-out sets as numbers, and the note stays as it was', /^16Pike push-up \| 13Decline push-up \| 13Prone Y raise$/.test(rwA.chips) && !/Max set|All out/.test(rwA.note), rwA);
  await a.ctx.close();
  // a second workout: past the working amount by two or more adds one; short of it takes one off; a max set nobody stopped teaches nothing
  const b = await open(URL, { follow: true, prep: true, state: Object.assign({}, seed, { lv: L(3), work: { pike: 10, decline: 10, ysup: 10, pushup: 10, hollow: 30 }, top: { pike: 13, decline: 14, ysup: 12 }, tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
  await run(b.page, 200); await b.page.locator('#todayBtn').click(); await run(b.page, 300);
  let holdSeen = null;
  for (let g = 0; g < 6000; g++) {
    const s = await at(b.page); if (s.closed || s.reward) break;
    if (s.feel) { await B(b.page, 'feelsave'); await run(b.page, 300); continue; }
    if (/\bmaxdone\b/.test(s.acts)) { const want = s.name === 'Pike push-up' ? 15 : s.name === 'Decline push-up' ? 8 : 999; if (+s.n > want) { await B(b.page, 'maxdone'); await run(b.page, 200); continue; } }
    if (/stophold/.test(s.acts)) { holdSeen = { n: s.n, u: s.u, pill: s.pill }; if (+s.n >= 44) { await B(b.page, 'stophold'); await run(b.page, 200); continue; } }
    if (/\bstart\b/.test(s.acts) && !/pause/.test(s.acts)) await B(b.page, 'start');
    await run(b.page, 400);
  }
  const rwB = await b.page.evaluate(() => [...document.querySelectorAll('#rMax span')].map(x => x.textContent).join(' | ')), o2 = await ls(b.page);
  check('next time: two or more past the working amount adds one (10 → 11), short of it takes one off (10 → 9), and the reward shows the gain', o2.work.pike === 11 && o2.work.decline === 9 && o2.top.pike === 15 && o2.top.decline === 14 && /15Pike push-up\+2/.test(rwB), [o2.work, o2.top, rwB]);
  check('a max set nobody stopped is taken as the working amount and changes nothing', o2.work.ysup === 10 && o2.top.ysup === 12, [o2.work.ysup, o2.top.ysup]);
  await b.ctx.close();
  // counting your own reps, at Intermediate: the pill says two, a max set asks how many, and a max hold stops on a tap
  const c = await open(URL, { prep: true, state: Object.assign({}, seed, { follow: false, lv: L(2), rung: 18, tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
  await run(c.page, 200); await c.page.locator('#todayBtn').click(); await run(c.page, 300);
  const seenC = { pill: '', maxIdle: '', enter: '', hold: null };
  for (let g = 0; g < 3000; g++) {
    const s = await at(c.page); if (s.closed || s.reward) break;
    if (s.feel) { await B(c.page, 'feelsave'); await run(c.page, 300); continue; }
    if (s.pill && s.pill !== 'All out') seenC.pill = s.pill;
    if (/savecount/.test(s.acts)) { seenC.enter = s.name; await B(c.page, 'plus5'); await B(c.page, 'plus5'); await B(c.page, 'plus'); await B(c.page, 'savecount'); await run(c.page, 200); continue; }
    if (/counted/.test(s.acts)) { seenC.maxIdle = s.acts + ' / ' + s.n + ' / ' + s.u + ' / ' + (/As many clean reps as you can/.test(s.cue)); await B(c.page, 'counted'); await run(c.page, 100); continue; }
    if (/stophold/.test(s.acts)) { if (!seenC.hold0) seenC.hold0 = s.u; seenC.hold = { n: s.n, u: s.u, pill: s.pill }; if (+s.n >= 50) { await B(c.page, 'stophold'); await run(c.page, 200); continue; } await run(c.page, 1000); continue; }
    if (/\bdone\b/.test(s.acts)) { await B(c.page, 'done'); await run(c.page, 200); continue; }
    if (/skiprest/.test(s.acts)) { await B(c.page, 'skiprest'); await run(c.page, 200); continue; }
    if (/\bstart\b/.test(s.acts) && !/pause/.test(s.acts)) await B(c.page, 'start');
    await run(c.page, 500);
  }
  const o3 = await ls(c.page), maxed = Object.keys(o3.top);
  check('at Intermediate the pill says two; counting your own reps, an all-out set names the number to beat ("aim past 10"; 0.25.3 said "beat your 10" for one night), asks "How many?" and saves the answer (0.25.4: How sits in the row while it waits)', seenC.pill === 'Leave 2 in the tank' && /^counted,follow,backstep,how,skip \/ Max \/ aim past \d+ \/ true$/.test(seenC.maxIdle) && seenC.enter === 'How many?' && maxed.some(k => o3.top[k] === 11 && o3.work[k] === 8), [seenC, o3.top, o3.work]);
  check('an all-out hold counts up until its button is tapped, names the time to beat from the first second (0.25.3; it said "seconds held" until the working time was behind), and is kept in seconds, in steps of five', seenC.hold && /^aim past \d+ sec$/.test(seenC.hold0) && /^Rio holds \d+$/.test(seenC.hold.u) && seenC.hold.pill === 'All out' && maxed.some(k => o3.top[k] >= 50 && o3.top[k] < 60 && o3.work[k] % 5 === 0 && o3.work[k] >= 35 && o3.work[k] <= 45), [seenC.hold, o3.top, o3.work]);
  await c.ctx.close();
}
// ---------- 0.21.0: a backup code keeps a person's progress, and carries it to another phone ----------
{
  const a = await open(URL, { follow: true, prep: true, state: { v: 2, placed: true, based: true, rung: 12, xp: 1240, streak: 9, best: 14, lastDone: '2026-12-07', sessions: 30, seenPlans: true, char: 'rio', hue: 'blue', lv: L(2), work: { pike: 9 }, top: { pike: 13 }, favs: { addy: 2 }, pb: { pushup: 21 } } });
  await run(a.page, 200); await a.page.locator('#buddy').click(); await run(a.page, 300);
  await a.page.locator('#you [data-a="backup"]').scrollIntoViewIfNeeded(); await a.page.locator('#you [data-a="backup"]').click(); await run(a.page, 300);
  const code = await a.page.evaluate(() => { const s = document.querySelector('.sheet'); return { kind: document.getElementById('scrim').dataset.kind, h: s.querySelector('.h1').textContent, font: parseFloat(getComputedStyle(s.querySelector('#bkIn')).fontSize), code: (() => { let c = ''; const w = navigator.clipboard; return c; })() }; });
  const made = await a.page.evaluate(() => { const C = window.RungCore; return typeof C.backupCode === 'function' ? C.backupCode() : ''; });
  check('You has "Back up or move my progress"; its sheet gives a code and a place to paste one (16px, so the phone does not zoom)', code.kind === 'backup' && code.h === 'Keep your progress safe' && code.font >= 16 && /^RUNG1\.[A-Za-z0-9_-]{200,}$/.test(made), [code, made.slice(0, 30)]);
  await a.ctx.close();
  // on a fresh phone: a bad code is refused, a good one says what it holds and asks again before it replaces anything
  const b = await open(URL, { follow: true, prep: true, state: { v: 2, placed: true, based: true, rung: 1, xp: 10, streak: 0, sessions: 1, seenPlans: true } });
  await run(b.page, 200); await b.page.locator('#buddy').click(); await run(b.page, 300);
  await b.page.locator('#you [data-a="backup"]').scrollIntoViewIfNeeded(); await b.page.locator('#you [data-a="backup"]').click(); await run(b.page, 300);
  await b.page.locator('#bkIn').fill('RUNG1.notacode!!'); await b.page.locator('.sheet [data-a="restore"]').click(); await run(b.page, 100);
  const bad = await b.page.evaluate(() => document.getElementById('bkMsg').textContent), still1 = (await ls(b.page)).rung;
  await b.page.locator('#bkIn').fill('  ' + made.slice(0, 60) + '\n' + made.slice(60) + ' '); await b.page.locator('.sheet [data-a="restore"]').click(); await run(b.page, 100);
  const ask = await b.page.evaluate(() => ({ msg: document.getElementById('bkMsg').textContent, btn: document.querySelector('.sheet [data-a="restore"]').textContent })), still2 = (await ls(b.page)).rung;
  await b.page.locator('.sheet [data-a="restore"]').click(); await run(b.page, 400);
  const o = await ls(b.page), shown = await b.page.evaluate(() => ({ sheet: !document.getElementById('scrim').hidden, xp: document.getElementById('xpN').textContent, streakChip: document.getElementById('streakN').textContent, tab: document.querySelector('#nav [aria-current="page"]').dataset.tab }));
  check('a code that does not read is refused and nothing changes', /didn’t work/.test(bad) && still1 === 1, [bad, still1]);
  check('a good code, pasted with stray spaces and a line break, says what it holds and asks before replacing', /^This code holds 12 rungs, 1240 XP and a 9-day streak\. Restoring replaces what is on this phone\.$/.test(ask.msg) && ask.btn === 'Replace my progress' && still2 === 1, [ask, still2]);
  check('the second tap restores everything: rungs, XP, bests, working amounts and favorites', o.rung === 12 && o.xp === 1240 && o.best === 14 && o.work.pike === 9 && o.top.pike === 13 && o.favs.addy === 2 && o.pb.pushup === 21 && o.epoch >= 1 && !shown.sheet && shown.xp === '1240' && shown.tab === 'today', [o.rung, o.xp, o.work, o.favs, o.epoch, shown]);
  await b.ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
