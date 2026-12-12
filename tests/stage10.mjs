import { APP_URL } from './where.mjs';
// 0.10.0: the goal, one-sided moves shown, pace on the preview, warm-up and cool-down lengths, encouragement, highlighted personal bests.
import { browser, open, check, finish, run, ls, shot as rawShot, still, errors, checkin, playThrough, step, tapScreen } from './lib6.mjs';
const URL = process.argv[2] || APP_URL;
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const snap = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s), sd = q('#sides'), say = q('#say');
  return { top: q('#sCount').textContent, eye: q('.eyebrow') ? q('.eyebrow').textContent : '', name: q('.s-name') ? q('.s-name').textContent : '', n: q('#doseN') ? q('#doseN').textContent : '', u: (() => { const e = document.getElementById('doseU'), u = e ? e.textContent.trim() : '', g = document.getElementById('doseG'); return g && !g.hidden && g.textContent && u !== 'paused' && u !== 'get set' ? 'of ' + g.textContent.slice(2) + (u ? ', ' + u : '') : u; })(),   /* 0.28.0: "1 / 8" read as "of 8" */
   
    sides: sd ? [...sd.children].map(b => b.textContent + (b.classList.contains('on') ? '+' : '')).join('|') : '', say: say && !say.hidden ? say.textContent : '', pace: q('#paceTxt') ? q('#paceTxt').textContent : '',
    acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join(','), segs: [...document.querySelectorAll('#sSegs i')].map(i => i.classList.contains('rs') ? '|' : '.').join(''),
    leg: (() => { const f = q('#stage svg'); if (!f) return ''; const e = f.querySelectorAll('.live .cj'); return e.length ? (e[4].getAttribute('x2') || e[4].getAttribute('d') || '').slice(0, 24) : ''; })(), toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent }; });
const tap = async (page, a) => { await page.locator('#session [data-a="' + a + '"]').click(); await run(page, 120); };
const until = async (page, pred, slice = 100) => { for (let i = 0; i < 6000; i++) { const s = await snap(page); if (pred(s)) return s; await run(page, slice); } throw new Error('the screen never got there'); };
const today = page => page.evaluate(() => ({ sum: document.getElementById('tSum').textContent, note: document.getElementById('tNote').textContent }));
const list = async page => { await page.locator('#mixBtn').click(); await run(page, 80); return page.evaluate(() => ({ sum: document.getElementById('mSum').textContent, rows: [...document.querySelectorAll('#tList li')].map(li => (li.classList.contains('rhead') ? '#' : '') + li.textContent.trim()), ends: document.getElementById('tEnds').hidden ? null : document.getElementById('tEnds').textContent })); };

// ---------- rules ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => {
    const C = window.SmoloCore, T = 1000, lvs = n => ({ push: n, legs: n, core: n, cardio: n });
    const mk = (rung, lv, prep, more) => C.normalize(Object.assign({ v: 2, placed: true, intensity: 1, pebbles: rung - 1, lv: lvs(lv), prep }, more || {}));
    const P = (rung, lv, prep, more) => C.buildPlan(mk(rung, lv, prep, more), rung, T);
    const shape = p => p.steps.map(x => (x.part ? x.part[0].toUpperCase() : (x.round != null ? String(x.round) : '.')) + ':' + x.id + ':' + x.amt + (x.sides ? 's' : '')).join(' ');
    const secs = p => { let s = (p.steps.length - 1) * (p.rest || 10) + (p.rounds - 1) * 20; p.steps.forEach(x => { s += C.stepSeconds(x); }); return s; };
    const bad = []; let n = 0;
    // every setting, a few rungs and levels: the shape holds and the minutes are honest
    for (const rung of [1, 4, 11, 16, 19]) for (const lv of [0, 2, 3]) for (const w of C.ENDS) for (const c of C.ENDS) for (const mins of [0, 5, 15]) {
      const p = P(rung, lv, { warm: w, cool: c }, { tune: { mins } }), tag = 'r' + rung + ' L' + lv + ' w' + w + ' c' + c + ' m' + mins; n++;
      const warm = p.steps.filter(x => x.part === 'warm'), cool = p.steps.filter(x => x.part === 'cool'), blocks = C.END_BLOCKS;
      const promised = rung === 1 && w === 30 && c <= 30 && p.kind === 'pick';   // 0.27.0: the first workout leaves out its default cool-down to keep the promise
      if (c && !promised ? cool.length !== blocks[c].length || cool.some((x, i) => x.amt !== blocks[c][i] || x.kind !== 'time' || !C.STRETCH[x.id] || x.id === 'calfst' || (x.sides && x.amt < 40)) : cool.length) bad.push(tag + ' cool-down ' + shape(p));
      if (new Set(cool.map(x => x.id)).size !== cool.length) bad.push(tag + ' repeats a stretch');
      if (w > 30 ? warm.length !== blocks[w].length || warm.some((x, i) => x.amt !== blocks[w][i]) : warm.length) bad.push(tag + ' warm-up ' + shape(p));
      if (p.cool !== cool.length) bad.push(tag + ' cool count');
      if (cool.length && p.steps.slice(-cool.length).some(x => x.part !== 'cool')) bad.push(tag + ' cool-down is not last');
      if (warm.length && p.steps.slice(0, warm.length).some(x => x.part !== 'warm')) bad.push(tag + ' warm-up is not first');
      if (p.rounds > 1 && p.steps.length !== p.warm + p.rounds * p.per + p.cool) bad.push(tag + ' circuit shape');
      if (p.rounds > 1 && p.steps.some(x => x.part && x.round !== 0)) bad.push(tag + ' ends carry a round');
      if (mins && p.kind === 'rounds' && Math.abs(secs(p) - mins * 60) > 45 && w + c <= 120) bad.push(tag + ' misses the dial: ' + secs(p));
    }
    const d = P(1, 0, { warm: 30, cool: 30 }), none = P(1, 0, { warm: 0, cool: 0 }), long = P(1, 0, { warm: 300, cool: 300 }), mid = P(11, 2, { warm: 60, cool: 120 }), chk = C.buildPlan(Object.assign(C.fresh(), { placed: true, intensity: 1, lv: { push: 2, legs: 2, core: 2, cardio: 2 }, prep: { warm: 300, cool: 300 } }), 1, undefined, C.testWorkout('kneepush')), str = P(1, 0, { warm: 300, cool: 300 }, { tune: { style: 'stretch', mins: 10 } });
    const old = P(1, 0, { warm: 30, cool: 0 }), bare = C.buildPlan(C.normalize({ v: 2, placed: true, intensity: 1 }), 1, T);
    const again = shape(P(11, 2, { warm: 60, cool: 120 }));
    const cap = [P(14, 3, { warm: 300, cool: 300 }).rounds, P(14, 3, { warm: 30, cool: 0 }).rounds];
    const A = id => C.amtText({ id, mv: C.MOVES[id], kind: C.MOVES[id].kind, amt: 10, sides: !!C.MOVES[id].sides });
    return { n, bad: bad.slice(0, 8), badN: bad.length, d: shape(d), dSum: [d.mins, d.per, d.warm, d.cool], none: shape(none), long: [long.steps.filter(x => x.part === 'warm').map(x => x.id + x.amt).join(','), long.steps.filter(x => !x.part).length, long.cool, long.mins], mid: shape(mid), midSame: again === shape(mid),
      chk: shape(chk), str: str.steps.some(x => x.part), old: shape(old), bare: shape(bare) === shape(old), cap,
      amt: [A('squat'), A('bulgarian'), A('sgbridge'), A('lunge'), A('taps'), A('plank'), A('quadst'), A('crossarm')], each: [C.MOVES.sgbridge.each, C.MOVES.sgbridge.alt, C.MOVES.sgbridge.side, C.MOVES.taps.side, C.MOVES.squat.side],
      norm: [C.normalize({ goal: 'lean' }).goal, C.normalize({ goal: 'rich' }).goal, C.normalize({ prep: { warm: 120, cool: 45 } }).prep, C.normalize({ pins: ['plank', 'x', 'pushup'] }).pins, C.normalize({ cheer: false }).cheer, C.fresh().prep, C.fresh().goal] };
  });
  check('rules: ' + r.n + ' plans across every warm-up and cool-down length keep their shape and land on the dial', r.badN === 0, r.bad);
  check('rules: short and short is the rung as written with the cool-down left out, three minutes: the first workout keeps the promise', /^\.:march:30 \.:squat:8 \.:incline:6 \.:bridge:10 \.:plank:15$/.test(r.d) && r.dSum.join() === '3,5,0,0', [r.d, r.dSum]);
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
  check('leaving: reminded of the goal and how little is left', q.h1 === 'Leave this workout?' && /^You came here to get stronger\. \d+ min to go\.$/.test(q.why) && / \|\| Leaving loses this workout\.$/.test(q.rest) && q.acts === 'Keep going,Leave', q);
  await shot(page, 'T05-leave');
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 100); await still(page);
  // skip everything else: a warm-up alone is not logged
  for (let k = 0; k < 12; k++) { s = await snap(page); if (/(^|,)skip(,|$)/.test(s.acts)) await tap(page, 'skip'); else if (/skiprest/.test(s.acts)) await tap(page, 'skiprest'); else break; }
  await run(page, 300);
  const st = await ls(page), toast = await page.evaluate(() => document.getElementById('toast').textContent);
  check('a workout with only its warm-up done is not logged', st.pebbles === 0 && st.sessions === 0 && /didn’t count/.test(toast), { pebbles: st.pebbles, toast });
  await ctx.close();
}

// ---------- one-sided moves say so ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { pebbles: 11, lv: L(2) }) });   // rung 12: jacks>burpee, lunge>bulgarian, squat>jumpsquat, birddog>taps, wallsit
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
  const f = await open(URL, { follow: true, state: Object.assign({}, base, { pebbles: 11, lv: L(2), pace: 1.6 }) });
  const flip = await f.page.evaluate(() => { const C = window.SmoloCore, fg = C.FIGS.bulgarian.kf[1]; return [fg.f1.join(), fg.f2.join()]; });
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
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { pebbles: 0 }) });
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
  check('before a count starts: Slower and Faster sit above Start the count', s.acts === 'slower,faster,start,self,how,backstep,zpause,skip' && s.pace === '3.1 s a rep', s);
  await tap(page, 'faster'); await tap(page, 'faster'); await tap(page, 'faster'); s = await snap(page);
  check('Faster three times before the count: 2.3 seconds a rep, still waiting for Start', s.pace === '2.3 s a rep' && s.acts === 'slower,faster,start,self,how,backstep,zpause,skip' && (await ls(page)).pace === 0.9, s);
  await shot(page, 'T09-before-count');
  await tap(page, 'start'); s = await until(page, x => x.u === 'of 8');
  const t0 = Date.now(); await run(page, 2300 * 3 + 200); s = await snap(page);
  check('and the count runs at that pace', s.n === '4', s);
  await ctx.close();
}

// ---------- encouragement can be turned off; highlighted bests ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { goal: 'habit', pebbles: 9, lv: L(1), pb: { pushup: 12, plank: 65 } }) });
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
  check('Settings show the goal, the lengths and encouragement', /Your goal=Build a habit/.test(y.set) && /Warm-up and cool-down=30 sec, none/.test(y.set) && /Encouragement=On \| Count my reps=(On|Off) \| Haptics=On/.test(y.set), y.set);
  await page.locator('#you [data-a="goal"]').click(); await run(page, 100);
  // 0.25.2: the sheet takes any number of reasons and stays open. To change the lead: take the old one back, pick the new one, Done.
  await page.locator('#scrim [data-goal="habit"]').click(); await run(page, 100); await page.locator('#scrim [data-goal="lean"]').click(); await run(page, 100);
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 100); await still(page);
  await page.locator('#you [data-a="cheer"]').click(); await run(page, 60);
  y = await rows(); st = await ls(page);
  check('the goal can be changed and encouragement turned off', /Your goal=Get in shape/.test(y.set) && /Encouragement=Off/.test(y.set) && await page.locator('#you [data-a="cheer"] .sw.on').count() === 0 && st.goal === 'lean' && st.cheer === false, y.set);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 80);
  await page.locator('#todayBtn').click(); await run(page, 300);
  const s = await snap(page), said = await page.evaluate(() => window.SmoloCore.said().length);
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
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { pebbles: 5, lv: L(3), prep: { warm: 60, cool: 30 } }) });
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
  { await run(page, 400); const rt = await page.evaluate(() => { const w = document.querySelector('#session .rt-wd'); return { letters: w ? w.querySelectorAll('.rtc path:not(.lm0)').length : 0, cols: w ? [...w.querySelectorAll('.rtc path:not(.lm0)')].map(p => p.getAttribute('class')).join(',') : '', box: w ? w.classList.contains('box') : null, other: document.querySelectorAll('#session .rt-mark, #sBody .trail').length, next: (document.querySelector('#sBody .rt-next p') || {}).textContent || '', nextFig: document.querySelectorAll('#sBody .rt-next .stage svg').length, acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join(','), skip: (document.querySelector('#sZones [data-a="skiprest"]') || { getAttribute: () => '' }).getAttribute('aria-label'), sr: (document.querySelector('#session .s-name') || {}).textContent || '', wide: w ? Math.round(w.getBoundingClientRect().width / document.getElementById('sBody').clientWidth * 100) : 0 }; });
    check('a rest shows REST in the line lettering, one row at wordmark size (0.28.1, not screen-wide), one color, opened out of its box, with the seconds and the skip strip ("Skip rest"), and the next move comes into view under it', /^Next/.test(rt.next) && rt.nextFig === 1 && rt.letters === 4 && rt.cols === 'wm-l,wm-l,wm-l,wm-l' && rt.box === false && rt.other === 0 && rt.acts === 'how,backstep,zpause,skiprest' && rt.skip === 'Skip rest' && rt.sr.length > 0 && rt.wide <= 40, rt); }
  await until(page, s => /Round 2 of 3, move 3 of 4/.test(s.eye), 400);
  t = await trail(page);
  check('in round 2 the first round is ticked too', t.parts === 'v v Round 2[ooC.] 3 *', t);
  await until(page, s => s.eye === 'Cool-down', 400);
  t = await trail(page);
  check('the cool-down closes the row with every round ticked', t.parts === 'v v v v Cool-down[C]', t);
  await ctx.close();
  // one pass, and a check
  const one = await open(URL, { follow: true, prep: true, viewport: { width: 320, height: 568 }, state: Object.assign({}, base, { pebbles: 0, lv: L(0) }) });
  await one.page.locator('#todayBtn').click(); await run(one.page, 300);
  t = await trail(one.page);
  check('with one pass the trail counts the moves, and fits a small phone (the first workout has no cool-down: it keeps the promise)', t.parts === 'Move 1[C....]' && t.eye === 'Move 1 of 5' && t.fits, t);
  await one.ctx.close();
  const chk = await open(URL, { state: Object.assign({}, base, { pebbles: 4, lv: L(1) }) });
  await chk.page.locator('#nav [data-tab="stats"]').click(); await run(chk.page, 100);
  await chk.page.locator('#stats [data-test="pushup"]').click(); await run(chk.page, 300);
  t = await trail(chk.page);
  check('a test taken from Stats is named as a test, the one name it has everywhere (0.25.4)', /^Test\[C\.*\]$/.test(t.parts), t);
  await chk.ctx.close();
}
// ---------- feet on the floor, and the climber on the Ladder page ----------
// ---------- UX pass 1: the first welcome, and the reward ----------
// ---------- UX pass 2: Today for a newcomer (rebuilt in 0.17.0: a gym tile, the week, and one block for the next workout) ----------
// ---------- 0.13.0: landing on Today with "done" said once, the centre tab, all-time stats, sweat ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, goal: 'strong', lv: L(2) };
  const { page, ctx } = await open(URL, { prep: true, dials: false, state: seed });
  const tabs = await page.evaluate(() => [...document.querySelectorAll('#nav [data-tab]')].map(b => b.dataset.tab + (b.classList.contains('home') ? '*' : '')).join(' '));
  check('four tabs, Today marked as home', tabs === 'trail today* stats you', tabs);
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 150);
  check('all-time stats start empty and say how they fill', /^Finish a workout to start the count\.$/.test(await page.locator('#stList').textContent()) && await page.locator('#stQ').count() === 0);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 150);
  await page.locator('#todayBtn').click(); await run(page, 300);
  const r = await playThrough(page); if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 600); }
  await run(page, 1200);
  const rw = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { hero: q('#rHero').textContent, big: getComputedStyle(q('#rHero b')).fontSize, xp: !!q('#xpUp') || /XP/.test(q('#sBody').innerText), note: q('.cue').textContent, btn: q('[data-a="close"]').textContent }; });
  check('the reward says which pebble dropped and shows no XP; the first one says thanks', rw.hero === 'Pebble 1 dropped' && rw.xp === false && /^Thanks for starting\. Next: .+, about \d+ min\. 4 pebbles to Red\.$/.test(rw.note) && rw.btn === 'Done', rw);
  await page.locator('#session [data-aim="7"]').click(); await run(page, 150);
  check('a streak goal picked on the reward shows on the streak line at once: "1-day streak of 7"', (await page.locator('#session .rw-streak').innerText()).replace(/\s+/g, ' ') === '1-day streak of 7', await page.locator('#session .rw-streak').innerText());
  await page.locator('#session [data-a="close"]').click(); await run(page, 500);
  const td = await page.evaluate(() => { const g = id => document.getElementById(id); return { tab: document.querySelector('#nav [aria-current="page"]').dataset.tab, title: g('todayTitle').textContent, sub: g('todaySub').textContent, card: document.querySelectorAll('#weekBtn .week span').length, tick: document.querySelectorAll('#weekBtn .week .pb-solid').length, words: (g('tab-today').innerText.match(/Done for today/g) || []).length, o: JSON.parse(localStorage.getItem('smolo.progress.v1')) }; });
  check('after a workout you land on Today; its title names the next workout, and "done" is today’s pebble turned solid in the week of seven, not words', td.tab === 'today' && /^Next: /.test(td.title) && td.sub === '' && td.tick === 1 && td.words === 0 && td.card === 7, td);
  const tot = Object.values(td.o.totals), reps = tot.reduce((a, t) => a + t[0], 0);
  check('every move done went into the running tally', tot.length >= 4 && reps > 0 && tot.every(t => t.length === 3 && t[2] >= 1) && td.o.since === '2026-12-07', td.o.totals);
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 150);
  const stx = await page.evaluate(() => ({ tiles: [...document.querySelectorAll('#stats .stat')].map(x => x.textContent).join(' | '), rows: [...document.querySelectorAll('#stList li')].map(li => li.querySelector('span').firstChild.textContent + '=' + li.querySelector('b').textContent), since: document.getElementById('stSince').textContent }));
  check('the stats page lists them, biggest first, with the totals on top', stx.rows.length === tot.length && stx.tiles.indexOf(reps + 'Reps counted') > -1 && /^1Workouts/.test(stx.tiles) && /Moves are counted from Dec 7, 2026\./.test(stx.since), stx);
  await ctx.close();
  // a long list gets a box to find a move in
  const totals = {}; ['squat', 'lunge', 'bridge', 'plank', 'pushup', 'kneepush', 'incline', 'wallsit', 'deadbug', 'birddog', 'superman'].forEach((k, i) => { totals[k] = k === 'plank' || k === 'wallsit' ? [0, 600 + i, 9] : [100 * (i + 1), 0, 10]; });
  const b = await open(URL, { state: Object.assign({}, seed, { pebbles: 6, sessions: 30, minutes: 150, best: 12, totals, since: '2026-11-01' }) });
  await b.page.locator('#nav [data-tab="stats"]').click(); await run(b.page, 150);
  const n0 = await b.page.locator('#stList li').count();
  await b.page.locator('#stQ').fill('push'); await run(b.page, 100);
  const found = await b.page.locator('#stList li span').allTextContents();
  await b.page.locator('#stQ').fill('zzz'); await run(b.page, 100);
  check('with more than eight moves there is a search box, and it narrows the list as you type', n0 === 11 && found.length === 3 && found.every(x => /push/i.test(x)) && /No move by that name yet/.test(await b.page.locator('#stList').textContent()) && await b.page.locator('#stQ').inputValue() === 'zzz', [n0, found]);
  const kept = await b.page.evaluate(() => { const C = window.SmoloCore, o = C.normalize({ totals: { squat: [5, 0, 1], nope: [9, 9, 9], plank: 'x', lunge: [-3, 2.7, 1] }, since: 'yesterday' }); return JSON.stringify([o.totals, o.since, C.fresh().totals]); });
  check('only real moves and whole numbers are kept in the tally', kept === '[{"squat":[5,0,1],"lunge":[0,2,1]},null,{}]', kept);
  // sweat: on the skin, and falling toward the floor whatever the body is doing
  const sw = await b.page.evaluate(async () => { const C = window.SmoloCore, d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:600px;height:400px;z-index:999;background:#fff'; document.body.appendChild(d);
    const out = {};
    for (const id of ['plank', 'squat']) { d.innerHTML = C.figMarkup(id, C.FIGS[id].kf[0], null, id, null, { ch: 'ace', mood: 2 }); const sv = d.firstChild, hd = sv.querySelector('.live .c-hd').getBoundingClientRect(), drops = [...sv.querySelectorAll('.live .c-sweat path')];
      const at = () => drops.map(p => { const r = p.getBoundingClientRect(); return [r.left + r.width / 2, r.top]; });
      out[id] = { n: drops.length, inHead: at().every(q => q[0] > hd.left - 2 && q[0] < hd.right + 2), upright: drops.every(p => { const r = p.getBoundingClientRect(); return r.height > r.width; }), cj: sv.querySelectorAll('.live .cj').length }; }
    d.remove(); return out; });
  check('sweat starts within the head and its drops stay upright, in a plank as in a squat', sw.plank.n === 3 && sw.plank.inHead && sw.plank.upright && sw.squat.inHead && sw.squat.upright && sw.plank.cj === 18, sw);
  await b.ctx.close();
}
// ---------- a test taken after the questions becomes the baseline; "Want more?" before the cool-down ----------
{
  const adv = async (page, stopAt) => { for (let g = 0; g < 900; g++) { const st = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return 'closed'; for (const a of ['more', 'feelsave', 'close', 'start', 'done', 'counted', 'savecount', 'stophold', 'skiprest']) if (q('[data-a="' + a + '"]')) return a; return ''; }); if (st === stopAt || st === 'closed' || st === 'close' || st === 'feelsave') return st; if (st && st !== 'more') await page.locator('#session [data-a="' + st + '"]').first().click(); await run(page, 1200); } return 'guard'; };
  // the real first open: the promise, the one question, the first workout, then the questions from the reward, and the tests offered after them
  const a = await open(URL, { follow: true });
  await run(a.page, 300);
  await a.page.locator('#scrim [data-a="next"]').click(); await run(a.page, 450);
  await a.page.locator('#scrim [data-begin="fresh"]').click(); await run(a.page, 800);
  const e0 = await playThrough(a.page); if (e0 === 'feelsave') { await a.page.locator('#session [data-a="feelsave"]').click(); await run(a.page, 900); }
  await a.page.locator('#session [data-a="ask"]').click(); await run(a.page, 600);
  await a.page.locator('#scrim [data-goal="strong"]').click(); await run(a.page, 150); await a.page.locator('#scrim [data-a="next"]').click(); await run(a.page, 300);
  for (const v of [1, 1, 1, 1, 0]) { await a.page.locator('#scrim .opt[data-v="' + v + '"]').click(); await run(a.page, 300); }
  await a.page.locator('#scrim [data-mins="5"]').click(); await run(a.page, 600);
  await a.page.locator('#scrim [data-a="fin"]').click(); await run(a.page, 600);
  const offer = await a.page.evaluate(() => ({ kind: document.getElementById('scrim').dataset.kind, h: (document.querySelector('#scrim .h1') || {}).textContent, setup: JSON.parse(localStorage.getItem('smolo.progress.v1')).setup }));
  check('once the questions are answered, and never before a workout, the tests are offered: "Want your starting numbers?"', offer.kind === 'tests' && offer.h === 'Want your starting numbers?' && offer.setup === 0, offer);
  await a.page.locator('#scrim [data-a="go"]').click(); await run(a.page, 600);
  await a.page.locator('#scrim [data-test="wallsit"]').click(); await run(a.page, 500);
  const inTest = await a.page.evaluate(() => !document.getElementById('session').hidden && document.getElementById('scrim').hidden);
  const end = await playThrough(a.page, { dwell: 9000 });
  if (await a.page.locator('#session [data-a="close"]').count()) { await a.page.locator('#session [data-a="close"]').click(); } await run(a.page, 600);
  const back = await a.page.evaluate(() => { const o = JSON.parse(localStorage.getItem('smolo.progress.v1')), s = document.querySelector('#scrim .sheet'); return { sheet: !!s && /where you are right now/.test(s.querySelector('.h1').textContent), chip: s ? s.querySelector('[data-test="wallsit"]').textContent : '', base: o.base.wallsit, pb: o.pb.wallsit, setup: o.setup, pebbles: o.pebbles }; });
  check('a test taken from that page runs at once and comes back there with the number logged as best and as baseline', inTest && end === 'close' && back.sheet && back.base > 0 && back.base === back.pb && /^\d+ secRetest$/.test(back.chip) && back.setup === 0 && back.pebbles === 1, [end, back]);
  await a.page.locator('#scrim [data-a="x"]').click(); await run(a.page, 400);
  await a.page.locator('#nav [data-tab="stats"]').click(); await run(a.page, 200);
  const row = await a.page.evaluate(() => [...document.querySelectorAll('#stats .pbrow')].map(r => r.querySelector('.pbn').textContent).join(' | '));
  check('Stats shows the baseline beside the best', new RegExp('Wall sitBaseline ' + back.base + ' sec').test(row) && (await ls(a.page)).setup === 0, row);
  await a.ctx.close();
  const seed = { v: 2, placed: true, based: true, intensity: 1, pebbles: 3, streak: 0, sessions: 3, goal: 'strong', lv: L(1) };
  const b = await open(URL, { follow: true, prep: true, dials: false, state: seed });
  await run(b.page, 200); await b.page.locator('#todayBtn').click(); await run(b.page, 300);
  const got = await adv(b.page, 'more');
  const pre = await b.page.evaluate(() => ({ segs: document.querySelectorAll('#sSegs i').length, acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(x => x.dataset.a).join(','), n: document.querySelector('#doseN').textContent }));
  check('on the rest before the cool-down, "Want more?" sits above Skip', got === 'more' && pre.acts === 'more,how,backstep,zpause,skiprest', [got, pre]);
  await b.page.locator('#session [data-a="more"]').click(); await run(b.page, 4000);
  const sh = await b.page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); return { h1: s.querySelector('.h1').textContent, subs: s.querySelectorAll('.sub').length, parts: [...s.querySelectorAll('[data-f]')].map(x => x.textContent).join('|'), mins: [...s.querySelectorAll('[data-m]')].map(x => x.textContent).join('|'), held: document.querySelector('#doseN').textContent }; });
  check('it asks only the body part and how much more, with legs three ways, and the rest waits meanwhile', sh.h1 === 'Want more?' && sh.subs === 0 && sh.parts === 'Full body|Upper body|Push|Pull|All legs|Front legs|Back legs|Core|Abs|Arms' && sh.mins === '5 min|10 min|15 min' && sh.held === pre.n, sh);
  await b.page.locator('#scrim [data-f="quads"]').click(); await run(b.page, 60); await b.page.locator('#scrim [data-m="10"]').click(); await run(b.page, 60);
  await b.page.locator('#scrim [data-a="add"]').click(); await run(b.page, 400);
  const post = await b.page.evaluate(() => ({ segs: document.querySelectorAll('#sSegs i').length, rest: document.querySelectorAll('#session .resttake').length, sheet: !document.getElementById('scrim').hidden, paused: document.getElementById('session').classList.contains('paused') }));
  check('Add it (0.25.4; the button said Keep going, which is now only the button that resumes a held workout) adds the block there and goes straight into it', post.segs > pre.segs + 3 && post.rest === 0 && !post.sheet && !post.paused, [pre.segs, post]);
  let e2 = await adv(b.page, 'more'); if (e2 === 'more') { await b.page.locator('#session [data-a="skiprest"]').click(); await run(b.page, 400); e2 = await adv(b.page, 'zz'); }
  const fin = await ls(b.page);
  check('the cool-down still follows; asking for more is logged as too easy (two notches up) and the last question is skipped', e2 === 'close' && Math.abs(fin.intensity - 1.2) < 1e-9 && fin.pebbles === 4, [e2, fin.intensity, fin.pebbles]);
  await b.ctx.close();
}
// ---------- Moves opens in the pile's place and Music is its own screen; the looks past pebble 100; what was done, said before the cool-down ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, pebbles: 3, streak: 0, sessions: 3, goal: 'strong', lv: L(1) };
  const a = await open(URL, { follow: true, prep: true, dials: false, state: seed });
  await run(a.page, 200);
  const pan = () => a.page.evaluate(() => { const sc = document.getElementById('scrim'), c = document.getElementById('pileBox').getBoundingClientRect(), b = document.getElementById('todayBtn').getBoundingClientRect(); if (sc.hidden) return { open: false }; const s = sc.firstChild.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { open: true, panel: sc.classList.contains('panel'), kind: sc.dataset.kind, over: Math.abs(s.left - c.left) < 1.5 && Math.abs(s.top - c.top) < 1.5 && Math.abs(s.width - c.width) < 1.5, live: !!hit && !!hit.closest('#todayBtn'), mix: document.getElementById('mixBtn').getAttribute('aria-pressed'), mus: document.getElementById('musicBtn').getAttribute('aria-pressed') }; });
  await a.page.locator('#mixBtn').click(); await run(a.page, 300); await still(a.page, 350); const p1 = await pan();
  check('Moves opens in the pile’s own place, as a tab: no sheet over the page, and the page under it stays live', p1.open && p1.panel && p1.kind === 'moves' && p1.over && p1.live && p1.mix === 'true' && p1.mus === 'false', p1);
  await a.page.locator('#mixBtn').click(); await run(a.page, 300); const p1b = await pan();
  check('the same tab closes it, and the pile is back', !p1b.open && (await a.page.locator('#pileBox .pile').isVisible()) && (await a.page.locator('#mixBtn').getAttribute('aria-pressed')) === 'false', p1b);
  await a.page.locator('#musicBtn').click(); await run(a.page, 300); await still(a.page, 350); const p2 = await pan();
  const full = await a.page.evaluate(() => { const s = document.querySelector('#scrim .sheet').getBoundingClientRect(), ap = document.getElementById('app').getBoundingClientRect(); return { w: Math.round(s.width - ap.width), h: Math.round(s.height - ap.height), line: /press play/i.test(document.querySelector('#scrim .sheet').textContent), fig: !!document.querySelector('#scrim #muFig svg') }; });
  check('Music is its own full screen: not a tab over the pile, no instruction line, the figure moving in the middle', p2.open && !p2.panel && p2.kind === 'music' && full.w === 0 && full.h === 0 && !full.line && full.fig, [p2, full]);
  await a.page.locator('#scrim [data-a="x"]').click(); await run(a.page, 300); const p3 = await pan();
  check('Done closes it, and the pile is back', !p3.open && (await a.page.locator('#pileBox .pile').isVisible()) && (await a.page.locator('#musicBtn').getAttribute('aria-pressed')) === 'false', p3);
  await a.page.locator('#tuneRow').click(); await run(a.page, 200); await a.page.locator('#mixBtn').click(); await run(a.page, 300); await still(a.page, 350);
  const p4 = await a.page.evaluate(() => { const sc = document.getElementById('scrim'), s = sc.firstChild.getBoundingClientRect(), c = document.getElementById('console').getBoundingClientRect(); return { panel: sc.classList.contains('panel'), over: s.top <= c.top + 1.5 && s.bottom >= c.bottom - 1.5, dials: JSON.parse(localStorage.getItem('smolo.progress.v1')).dials }; });
  await a.page.locator('#mixBtn').click(); await run(a.page, 300);
  check('with the dials open the tab covers the dials and leaves them as they were', p4.panel && p4.over && p4.dials === true && !(await a.page.locator('#console').isHidden()), p4);
  await a.page.locator('#tuneRow').click(); await run(a.page, 200);
  await a.page.locator('#brand').click(); await run(a.page, 300);
  const pg1 = await a.page.evaluate(() => ({ n: document.querySelectorAll('#scrim .hue').length, pager: document.querySelector('#scrim #huePg').textContent }));
  await a.page.locator('#scrim #huePg').click(); await run(a.page, 100);
  const pg2 = await a.page.evaluate(() => ({ h: document.querySelector('#scrim .h1').textContent, looks: [...document.querySelectorAll('#scrim .hue.look')].map(b => b.textContent + (b.classList.contains('locked') ? '*' : '')).join('|'), grad: [...document.querySelectorAll('#scrim .hue.look i')].every(i => /gradient/.test(i.style.background)), gifts: [100, 150, 200, 300].map(n => window.SmoloCore.giftAt(n).join(':')).join(',') }));
  check('the color sheet has a second page of looks, locked until pebbles 100, 150, 200 and 300', pg1.n === 6 && pg1.pager === 'Summit looks, from pebble 100' && pg2.h === 'Summit looks' && pg2.looks === 'Chrome · pebble 100*|Spectrum · pebble 150*|Platinum · pebble 200*|Aurora · pebble 300*' && pg2.grad && pg2.gifts === 'hue:chrome,hue:spectrum,hue:platinum,hue:aurora', [pg1, pg2]);
  await a.ctx.close();
  const b = await open(URL, { follow: true, prep: true, dials: false, state: Object.assign({}, seed, { pebbles: 150, hue: 'spectrum' }) });
  await run(b.page, 200);
  const worn = await b.page.evaluate(() => ({ bg: getComputedStyle(document.getElementById('todayBtn')).backgroundImage, acc: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), hue: document.documentElement.dataset.hue }));
  check('a look, once open, dresses the main button in its gradient', /gradient/.test(worn.bg) && worn.acc === '#9B6DFF' && worn.hue === 'spectrum', worn);
  await b.page.locator('#todayBtn').click(); await run(b.page, 300);
  let praise = '', nextSeen = 0;
  for (let g = 0; g < 900; g++) { const st = await b.page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return { a: 'closed' }; const pr = q('.rt-praise'); for (const x of ['more', 'feelsave', 'close', 'start', 'done', 'counted', 'savecount', 'stophold', 'skiprest']) if (q('[data-a="' + x + '"]')) return { a: x, pr: pr ? pr.textContent : '', nx: !!q('.rt-next .stage svg') }; return { a: '' }; }); if (st.nx) nextSeen++; if (st.a === 'more') { praise = st.pr; break; } if (st.a === 'closed' || st.a === 'close' || st.a === 'feelsave') break; if (st.a) await b.page.locator('#session [data-a="' + st.a + '"]').first().click(); await run(b.page, 1200); }
  check('before the cool-down the rest opens with what was done, as a count, in place of praise picked at random (0.25.4)', /^(All \d+ (moves|rounds) done|\d+ of \d+ moves done)$/.test(praise) && nextSeen >= 1, [praise, nextSeen]);
  await b.ctx.close();
}
// ---------- 0.19.0: the program (today's length, Customize and back, goal-set rests) and the branded cards ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, pebbles: 3, streak: 0, sessions: 3, goal: 'lean', lv: L(1), mode: 'program', program: { mins: 0 }, prep: { warm: 60, cool: 30 } };
  const a = await open(URL, { follow: true, prep: true, program: true, dials: false, state: seed });
  await run(a.page, 200);
  const chips = () => a.page.evaluate(() => [...document.querySelectorAll('#tChips .tchip2')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' '));
  const c0 = await chips(), sum0 = await a.page.locator('#tSum').textContent();
  await a.page.locator('#tChips [data-m="3"]').click(); await run(a.page, 150);
  const o1 = await ls(a.page), sum1 = await a.page.locator('#tSum').textContent();
  check('on the program, Today has one control: today’s length. Three minutes today changes today and leaves the program alone', /\*/.test(c0) && (await chips()) === '3* 5 10 15 20 30' && /3 min$/.test(sum1) && sum1 !== sum0 && o1.today.mins === 3 && o1.tune.mins === 0 && o1.mode === 'program' && await a.page.locator('#console').isHidden(), [c0, sum0, sum1, o1.today, o1.tune]);
  const tomorrow = await a.page.evaluate(() => { const C = window.SmoloCore, o = JSON.parse(localStorage.getItem('smolo.progress.v1')); o.today.d = '2026-12-06'; return C.buildPlan(C.normalize(o), 4).mins; });
  check('the change is for that day only: with another date the program’s own length is back', tomorrow > 3, tomorrow);
  const rests = await a.page.evaluate(() => { const C = window.SmoloCore, o = JSON.parse(localStorage.getItem('smolo.progress.v1')); return ['strong', 'lean', 'feel', 'habit', 'weight', 'stress', 'health', 'back'].map(g => C.buildPlan(C.normalize(Object.assign({}, o, { goals: [g] })), 4).rest).join(','); });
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
  check('0.28.1: the start is the begin card, Smolo with the workout\'s segments and no lettering; the cool-down and the end keep their drawn words; no card blocks a tap', first === '|0|none' && words.join(' > ') === 'COOL DOWN > DONE', [first, words]);
  await a.ctx.close();
}
// ---------- 0.20.0: favorites. The leg favorite runs as its video does: pairs with no rest inside them, both legs, a finisher ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, pebbles: 3, streak: 2, lastDone: '2026-12-06', sessions: 4, lv: L(1), mode: 'program', program: { mins: 0 } };
  const a = await open(URL, { follow: true, prep: true, program: true, dials: false, state: seed });
  await run(a.page, 200);
  const plan = await a.page.evaluate(() => {
    const C = window.SmoloCore, rt = C.ROUTINES[0], p = C.routinePlan(rt, C.normalize({ placed: true, prep: { warm: 30, cool: 0 } })), main = p.steps.filter(x => !x.part);
    const want = { neck: [['s', 'hd'], 6.5], torso: [['h', 's'], 17], ua1: [['s', 'e1'], 8.5], fa1: [['e1', 'w1'], 8.4], ua2: [['s', 'e2'], 8.5], fa2: [['e2', 'w2'], 8.4], th1: [['h', 'k1'], 13], sh1: [['k1', 'f1'], 13], th2: [['h', 'k2'], 13], sh2: [['k2', 'f2'], 13] }, bad = [];
    // A figure seen from the side has its limbs in the picture, so each keeps its true length. Seen from the front (0.25.1, the staggered squat to
    // squat) a limb that points at the viewer is drawn short, so there the rule is "never longer than true", measured from the shoulder and hip joints.
    const joint = (q, k) => k === 'th1' ? [q.h[0] - 2.6, q.h[1]] : k === 'th2' ? [q.h[0] + 2.6, q.h[1]] : k === 'ua1' ? [q.s[0] - 4.6, q.s[1] + .9] : k === 'ua2' ? [q.s[0] + 4.6, q.s[1] + .9] : null;
    main.forEach(x => { const fg = C.FIGS[x.mv.fig]; if (!fg) { bad.push('no figure ' + x.id); return; } fg.kf.forEach((q, i) => { for (const k in want) { const A = (fg.front && joint(q, k)) || q[want[k][0][0]], B = q[want[k][0][1]], d = Math.hypot(A[0] - B[0], A[1] - B[1]); if (fg.front ? d - want[k][1] > 1.2 : Math.abs(d - want[k][1]) > 1.2) bad.push(x.id + ' kf' + i + ' ' + k + ' ' + d.toFixed(1)); } }); });
    const pairs = []; for (let i = 0; i + 1 < main.length - 3; i += 2) pairs.push(main[i].id + '>' + main[i + 1].id + ':' + main[i].amt + '/' + main[i + 1].amt + (main[i].chain && !main[i + 1].chain ? '' : ' BADCHAIN') + (main[i].side || '') + (main[i + 1].side || ''));
    const keep = C.normalize({ favs: { quads: 3, nope: 9, bad: -2 } }).favs;
    return { id: rt.id, name: rt.name, n: main.length, pairs: pairs.join(' '), fin: main.slice(-3).map(x => x.id + ':' + x.amt + (x.chain ? '+' : '')).join(' '), mins: p.mins, rest: p.rest, warm: p.steps[0].part, bad, inMix: main.filter(x => C.MIX[x.id]).length, keep: JSON.stringify(keep), gear: main.filter(x => x.g).length, one: JSON.stringify(C.gearShapes('db1', C.FIGS.stag.kf[0], false).length) + '/' + C.gearShapes('db', C.FIGS.stag.kf[0], false).length };
  });
  const wantPairs = 'hesq2>hesq15:50/50 hesq2>hesq15:50/50 slunge2>flunge:50/50LL slunge2>flunge:50/50RR hesq1>hesqh:50/50 hesq1>hesqh:50/50 calfr>calfp:50/50 calfr>calfp:50/50 wscalf>wshold:50/50 wscalf>wshold:50/50 stagsq>stag:50/50LL stagsq>stag:50/50RR hesqp>hesqph:50/50 hesqp>hesqph:50/50 bulg1>slunge:50/50LL bulg1>slunge:50/50RR bulgp>bulgpl:50/50LL bulgp>bulgpl:50/50RR';
  check('Front legs and calves is the workout as listed: nine pairs, each twice, 50 seconds a move, one-leg pairs left then right', plan.id === 'quads' && plan.name === 'Front legs and calves' && plan.n === 39 && plan.pairs === wantPairs, plan.pairs);
  check('it ends on the 30/30/30 finisher, run straight through', plan.fin === 'hesq2:30+ hesq1h:30+ hesqpl:30', plan.fin);
  check('about 40 minutes, with 20 seconds between pairs once the count-in is added (17 + 3)', plan.mins >= 38 && plan.mins <= 42 && plan.rest === 17 && plan.warm === 'warm', [plan.mins, plan.rest, plan.warm]);
  check('every one of its moves has a figure with true limb lengths, and none can turn up in a mix', plan.bad.length === 0 && plan.inMix === 0, plan.bad.slice(0, 6));
  check('one dumbbell draws one, two draw two; the count of finishes is kept, and only for favorites that exist', plan.one === '1/2' && plan.keep === '{"quads":3}', [plan.one, plan.keep]);
  const heel = await a.page.evaluate(() => { const C = window.SmoloCore, shoe = pose => { const h = document.createElement('div'); h.style.cssText = 'position:absolute;left:0;top:0;width:168px;height:132px'; h.innerHTML = C.figMarkup('calf', pose, null, '', null, {}); document.body.appendChild(h); const els = [...h.querySelectorAll('.live .c-shoe')], bb = els[els.length - 1].getBBox(); h.remove(); return { top: bb.y, bottom: bb.y + bb.height }; }; return { up: shoe(C.FIGS.calf.kf[1]), flat: shoe(C.FIGS.calf.kf[0]), ankle: C.FIGS.calf.kf[1].f1[1], keeps: !!C.flipPose(C.FIGS.calf.kf[1], false).tp, block: /class="prop blk"/.test(C.FIGS.hesq.props) }; });
  check('up on the toes the heel rises and the ball of the foot stays on the floor; heel-elevated squats stand on a block', heel.ankle < 70 && heel.up.bottom > 73 && heel.up.bottom < 75.3 && heel.flat.bottom > 73 && heel.flat.bottom < 75.3 && heel.up.top < heel.flat.top - 1.5 && heel.keeps && heel.block, heel);
  await a.page.locator('#nav [data-tab="you"]').click(); await run(a.page, 300);
  const card = await a.page.evaluate(() => { const f = document.querySelector('#you .fav'), r = f.getBoundingClientRect(); return { text: f.innerText.replace(/\n+/g, ' | '), fig: !!f.querySelector('.fav-fig svg'), inView: r.bottom < innerHeight - 60, h2: [...document.querySelectorAll('#you .h2')].map(h => h.textContent).slice(0, 2).join(',') }; });
  check('the You page has Favorites, in the first screen, with the workout on a card', card.h2 === 'Favorites,Last four weeks' && /^Front legs and calves \| Leg day, \d\d min$/.test(card.text) && card.fig && card.inView, card);
  await a.page.locator('#you .fav').click(); await run(a.page, 300);
  const sheet = await a.page.evaluate(() => { const s = document.querySelector('.sheet'), go = s.querySelector('[data-a="go"]'), r = go.getBoundingClientRect(), src = s.querySelector('a.fv-src'); return { kind: document.getElementById('scrim').dataset.kind, h: s.querySelector('.h1').textContent, need: [...s.querySelectorAll('.fv-need span')].map(x => x.textContent).join('|'), go: go.textContent, goSeen: r.bottom < innerHeight, rows: s.querySelectorAll('.fv-list li').length, href: src.getAttribute('href'), by: src.innerText.replace(/\n+/g, ' | '), cap: s.querySelector('#fvCap b').textContent, fig: !!s.querySelector('#fvFig svg'), on: [...s.querySelectorAll('.fv-list li')].findIndex(l => l.classList.contains('on')) }; });
  check('its sheet shows what to have at hand and Start without scrolling', sheet.kind === 'fav' && sheet.h === 'Front legs and calves' && sheet.need === '2 dumbbells|A chair|A wall|A block or thick book' && sheet.go === 'Start workout' && sheet.goSeen, sheet);
  check('and under that the nine pairs and the finisher, with the workout credited to its maker and linked to her video', sheet.rows === 10 && sheet.href === 'https://youtu.be/pNqJ3ZAU178' && /^By Caroline Girvan \| EPIC III, Day 11\. Watch her video$/.test(sheet.by), [sheet.rows, sheet.href, sheet.by]);
  await run(a.page, 2800 * 2 + 200);
  const cyc = await a.page.evaluate(() => ({ cap: document.querySelector('#fvCap b').textContent, on: [...document.querySelectorAll('.fv-list li')].findIndex(l => l.classList.contains('on')) }));
  check('the figure on the sheet goes through the workout a move at a time, and the list marks the pair it is on', sheet.cap === 'Heel-elevated squat' && sheet.fig && sheet.on === 0 && cyc.cap === 'Static lunge' && cyc.on === 1, [sheet.cap, cyc]);
  await a.page.locator('.sheet [data-a="go"]').click(); await run(a.page, 200);
  const at = () => a.page.evaluate(() => { const q = s => document.querySelector('#session ' + s), t = e => e ? e.textContent.trim() : ''; if (document.getElementById('session').hidden) return { closed: true }; return { count: t(document.getElementById('sCount')), name: t(q('.s-name')), pills: [...document.querySelectorAll('#session .sides b')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')).join('+'), n: t(q('#doseN')), u: (() => { const e = document.getElementById('doseU'), u = e ? e.textContent.trim() : '', g = document.getElementById('doseG'); return g && !g.hidden && g.textContent && u !== 'paused' && u !== 'get set' ? 'of ' + g.textContent.slice(2) + (u ? ', ' + u : '') : u; })(),   /* 0.28.0: "1 / 8" read as "of 8" */  then: (q('.then') ? q('.then').innerText.replace(/\n+/g, ' ') : ''), next: [...document.querySelectorAll('#session .rt-next p')].map(p => p.textContent.trim()).join(' '), rest: !!q('.resttake'), reward: !!q('#rwPile'), btns: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join(','), trail: t(q('#trail .tc b')), parts: document.querySelectorAll('#trail > *').length, long: !!q('#trail.long'), tw: q('#trail') ? q('#trail').scrollWidth - q('#trail').clientWidth : 0 }; });
  const s0 = await at();
  await a.page.locator('#session [data-a="start"]').click(); await run(a.page, 3000 + 30000 + 500);
  const r1 = await at(); await run(a.page, 17000 + 3000 + 2000);
  const m1 = await at(); await run(a.page, 48000 + 1500);
  const m2 = await at(); await run(a.page, 2000 + 5000);
  const m2b = await at();
  check('it opens on the warm-up and waits for one tap; from then on it runs itself', s0.count === '1/41' && s0.btns === 'start,music,how,zpause,skip' && r1.rest && /Heel-elevated squat\s*50 sec, 2 dumbbells/.test(r1.next) && m1.name === 'Heel-elevated squat' && m1.u === 'seconds left' && +m1.n === 48, [s0, r1.next, m1]);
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
  check('past halfway it can be finished there: what was done counts, and no pebble drops', /You’re past halfway\. Finish here and what you did counts\./.test(q2) && e1.reward && o1.pebbles === 3 && o1.favs.quads === 1 && o1.streak === 3 && o1.sessions === 5, [q2, o1.pebbles, o1.favs, o1.streak]);
  const rew = await a.page.evaluate(() => document.querySelector('#rHero').textContent);
  await a.page.locator('#session [data-a="close"]').click(); await run(a.page, 300);
  await a.page.locator('#nav [data-tab="you"]').click(); await run(a.page, 300);
  const card2 = await a.page.evaluate(() => document.querySelector('#you .fav').innerText.replace(/\n+/g, ' | '));
  check('the end names the favorite, and its card counts the finish', rew === 'Front legs and calves done' && /done 1 time$/.test(card2) && o1.hard && o1.hard.f === 'legs', [rew, card2, o1.hard]);
  await a.page.locator('#nav [data-tab="stats"]').click(); await run(a.page, 300);
  const stat = await a.page.evaluate(() => [...document.querySelectorAll('#stats .rows li span')].map(x => x.firstChild.textContent));
  check('all-time stats tell apart moves that share a name by what was held', stat.includes('Heel-elevated squat, 2 dumbbells') && stat.includes('Heel-elevated squat, 1 dumbbell') && stat.includes('Static lunge, 2 dumbbells') && new Set(stat).size === stat.length, stat);
  await a.ctx.close();
  // the whole workout, with rep counting off and on a small phone: it still runs itself, pays in full and leaves the ladder alone
  const b = await open(URL, { prep: true, program: true, dials: false, state: Object.assign({}, seed, { follow: false }), viewport: { width: 320, height: 568 } });
  await run(b.page, 200);
  await b.page.locator('#nav [data-tab="you"]').click(); await run(b.page, 300); await b.page.locator('#you .fav').click(); await run(b.page, 300);
  const seen = await b.page.evaluate(() => { const go = document.querySelector('.sheet [data-a="go"]').getBoundingClientRect(); return go.bottom < innerHeight && go.top > 0; });
  await b.page.locator('.sheet [data-a="go"]').click(); await run(b.page, 200);
  await b.page.locator('#session [data-a="start"]').click();
  let taps = 0, names = [], over = 0, maxParts = 0, lastName = '';
  const atb = () => b.page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return { closed: true }; const tr = q('#trail'), nm = q('.s-name'); return { name: nm ? nm.textContent.trim() : '', rest: !!q('.resttake'), reward: !!q('#rwPile'), start: !!q('#sActions [data-a="start"]'), tw: tr ? tr.scrollWidth - tr.clientWidth : 0, parts: tr ? tr.children.length : 0, bw: document.getElementById('sBody').scrollWidth - document.getElementById('sBody').clientWidth }; });
  for (let g = 0; g < 4000; g++) { const s = await atb(); if (s.closed || s.reward) break; if (s.start) { taps++; await b.page.locator('#session [data-a="start"]').click(); } if (!s.rest && s.name && s.name !== lastName) { names.push(s.name); lastName = s.name; } if (s.rest) lastName = ''; over = Math.max(over, s.tw, s.bw); maxParts = Math.max(maxParts, s.parts); await run(b.page, 1000); }
  const o2 = await ls(b.page);
  check('with rep counting off and on a small phone it still runs itself from the first tap to the end', seen && taps === 0 && names.length === 41 && names[1] === 'Heel-elevated squat' && names[names.length - 2] === 'Squat pulses' && over <= 0, [seen, taps, names.length, over, maxParts]);
  check('finished whole it counts for the day and the streak, and the pile stays where it was', o2.pebbles === 3 && o2.streak === 3 && o2.favs.quads === 1 && o2.sessions === 5 && Math.round(o2.minutes) >= 39 && Math.round(o2.minutes) <= 41, [o2.pebbles, o2.streak, o2.favs, o2.minutes]);
  await b.ctx.close();
}
// ---------- 0.21.0: from Intermediate up a level sets effort: working amounts from the person's own results, max sets, Stop here ----------
{
  const seed = { v: 2, placed: true, based: true, intensity: 1, pebbles: 8, streak: 2, lastDone: '2026-12-06', sessions: 9, goal: 'strong', mode: 'custom' };
  const a = await open(URL, { follow: true, prep: true, state: Object.assign({}, seed, { lv: L(3), pb: { pushup: 30, plank: 120 }, tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
  await run(a.page, 200);
  const r = await a.page.evaluate(() => {
    const C = window.SmoloCore, L = n => ({ push: n, legs: n, core: n, cardio: n }), mk = o => C.normalize(Object.assign({ v: 2, placed: true, based: true, pebbles: 8, goal: 'strong', allout: true }, o));
    const main = p => p.steps.filter(x => !x.part), sum = p => main(p).filter(x => x.kind === 'reps').reduce((t, x) => t + x.amt * (x.mv.each ? 2 : 1), 0);
    const low = [0, 1].map(l => C.buildPlan(mk({ lv: L(l) }), 9)).every(p => p.steps.every(x => !x.eff && !x.max));
    const p2 = C.buildPlan(mk({ lv: L(2) }), 9), p3 = C.buildPlan(mk({ lv: L(3) }), 9), p1 = C.buildPlan(mk({ lv: L(1) }), 9);
    const effOk = [p2, p3].every((p, k) => main(p).every(x => { const st = mk({ lv: L(k + 2) }), e = C.effortAmt(x.id, st, 1); return !!x.eff === !!e && (!e || x.amt === e); }));
    const db = C.buildPlan(mk({ lv: L(3), tune: { mins: 10, focus: 'full', gear: 'db', style: 'strength', seed: 0 } }), 9);
    const st30 = mk({ lv: L(3), pb: { pushup: 30, plank: 120, wallsit: 100 } });
    const from = ['pushup', 'decline', 'pike', 'plank', 'hollow', 'wallsit', 'jumpsquat'].map(id => id + ':' + C.workOf(id, st30)).join(' ');
    const own = C.workOf('pike', mk({ lv: L(3), pb: { pushup: 30 }, work: { pike: 17 } })), byLevel = [C.workOf('pike', mk({ lv: L(2) })), C.workOf('pike', mk({ lv: L(3) }))].join();
    const maxOf = p => p.steps.map((x, i) => x.max ? x.id + '@' + (p.steps.map(y => y.id).lastIndexOf(x.id) === i ? 'last' : 'NOTLAST') + (x.mv.each ? ' EACH' : '') : '').filter(Boolean);
    const fresh3 = maxOf(p3), T = 20800;
    const light = maxOf(C.buildPlan(mk({ lv: L(3), pebbles: 10, hard: { d: T, f: 'legs' } }), 11, T + 1)), gentle = maxOf(C.buildPlan(mk({ lv: L(3), goal: 'feel' }), 9));
    const short = maxOf(C.buildPlan(mk({ lv: L(3), tune: { mins: 3, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }), 9));
    const all = { pike: 12, decline: 12, closepush: 12, pushup: 12, ysup: 12, hollow: 40, plank: 60, legraise: 12, taps: 12, superman: 12, deadbug: 12, birddog: 12 };
    const mid = maxOf(C.buildPlan(mk({ lv: L(2), work: all }), 9)), adv = maxOf(C.buildPlan(mk({ lv: L(3), work: all }), 9));
    const feel = [C.effortAmt('pike', mk({ lv: L(3), work: { pike: 20 }, goal: 'strong' }), 1), C.effortAmt('pike', mk({ lv: L(3), work: { pike: 20 }, goal: 'feel' }), 1), C.effortAmt('pike', mk({ lv: L(3), work: { pike: 12 } }), 1.6), C.effortAmt('pike', mk({ lv: L(3), work: { pike: 12 } }), .6)];
    const keep = C.normalize({ work: { pike: 14, nope: 9, goblet: 12, plank: 9999 }, top: { pike: 19, nope: 3 } });
    let worst = 0, n = 0;
    for (const lvl of [2, 3]) for (const mins of C.TIMES) for (const f of C.FOCI.map(x => x[0])) for (const g of ['none', 'db']) for (const rung of [3, 9, 14, 19]) for (const pbv of [0, 30]) { const p = C.buildPlan(mk({ pebbles: rung - 1, lv: L(lvl), pb: pbv ? { pushup: pbv, plank: 90 } : {}, tune: { mins, focus: f, gear: g, style: 'strength', seed: 0 } }), rung); if (p.kind === 'pick') continue; n++; worst = Math.max(worst, Math.abs(p.mins - mins)); }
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
  const at = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s), t = e => e ? e.textContent.trim() : ''; if (document.getElementById('session').hidden) return { closed: true }; return { name: t(q('.s-name')), pill: t(q('#effort')), n: t(q('#doseN')), u: (() => { const e = document.getElementById('doseU'), u = e ? e.textContent.trim() : '', g = document.getElementById('doseG'); return g && !g.hidden && g.textContent && u !== 'paused' && u !== 'get set' ? 'of ' + g.textContent.slice(2) + (u ? ', ' + u : '') : u; })(),   /* 0.28.0: "1 / 8" read as "of 8" */  rest: !!q('.resttake'), next: [...document.querySelectorAll('#session .rt-next p')].map(p => p.textContent.trim()).join(' '), reward: !!q('#rwPile'), feel: !!q('.feelhead'), acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join(','), cue: t(q('.cue')) }; });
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
    if (/\bstart\b/.test(s.acts) && !/\bpause\b/.test(s.acts)) await B(a.page, 'start');
    await run(a.page, 400);
  }
  const rwA = await a.page.evaluate(() => ({ chips: [...document.querySelectorAll('#rMax span')].map(x => x.textContent).join(' | '), note: document.querySelector('#sBody .cue').textContent }));
  const o1 = await ls(a.page);
  check('a working set says how much to leave (Advanced: one), and a count can be stopped where form goes', seenA.pills['Leave 1 in the tank'] === 1 && seenA.stop && seenA.stop.acts === 'slower,faster,stop,how,backstep,zpause,skip' && seenA.afterStop === true, seenA);
  check('the last set of a move is an all-out set (0.25.3: it was called "Max set" and "All you have", and named no number): the rest before it says so with the number and, since 0.25.4, the move’s cue; it counts up with one button to end it, and it cannot be held', /All out\. Aim past \d+ \S/.test(seenA.nextMax) && seenA.pills['All out'] === 1 && /^aim past \d+$/.test(seenA.maxU) && seenA.maxActs === 'slower,faster,maxdone,backstep,zpause,skip' && seenA.paused === false, seenA);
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
    if (/\bstart\b/.test(s.acts) && !/\bpause\b/.test(s.acts)) await B(b.page, 'start');
    await run(b.page, 400);
  }
  const rwB = await b.page.evaluate(() => [...document.querySelectorAll('#rMax span')].map(x => x.textContent).join(' | ')), o2 = await ls(b.page);
  check('next time: two or more past the working amount adds one (10 → 11), short of it takes one off (10 → 9), and the reward shows the gain', o2.work.pike === 11 && o2.work.decline === 9 && o2.top.pike === 15 && o2.top.decline === 14 && /15Pike push-up\+2/.test(rwB), [o2.work, o2.top, rwB]);
  check('a max set nobody stopped is taken as the working amount and changes nothing', o2.work.ysup === 10 && o2.top.ysup === 12, [o2.work.ysup, o2.top.ysup]);
  await b.ctx.close();
  // counting your own reps, at Intermediate: the pill says two, a max set asks how many, and a max hold stops on a tap
  const c = await open(URL, { prep: true, state: Object.assign({}, seed, { follow: false, lv: L(2), pebbles: 18, tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }) });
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
    if (/\bstart\b/.test(s.acts) && !/\bpause\b/.test(s.acts)) await B(c.page, 'start');
    await run(c.page, 500);
  }
  const o3 = await ls(c.page), maxed = Object.keys(o3.top);
  check('at Intermediate the pill says two; counting your own reps, an all-out set names the number to beat ("aim past 10"; 0.25.3 said "beat your 10" for one night), asks "How many?" and saves the answer (0.25.4: How sits in the row while it waits)', seenC.pill === 'Leave 2 in the tank' && /^counted,follow,how,backstep,zpause,skip \/ Max \/ aim past \d+ \/ true$/.test(seenC.maxIdle) && seenC.enter === 'How many?' && maxed.some(k => o3.top[k] === 11 && o3.work[k] === 8), [seenC, o3.top, o3.work]);
  check('an all-out hold counts up until its button is tapped, names the time to beat from the first second (0.25.3; it said "seconds held" until the working time was behind), and is kept in seconds, in steps of five', seenC.hold && /^aim past \d+ sec$/.test(seenC.hold0) && /^Smolo’s mark: \d+$/.test(seenC.hold.u) && seenC.hold.pill === 'All out' && maxed.some(k => o3.top[k] >= 50 && o3.top[k] < 60 && o3.work[k] % 5 === 0 && o3.work[k] >= 35 && o3.work[k] <= 45), [seenC.hold, o3.top, o3.work]);
  await c.ctx.close();
}
// ---------- 0.21.0: a backup code keeps a person's progress, and carries it to another phone ----------
{
  const a = await open(URL, { follow: true, prep: true, state: { v: 2, placed: true, based: true, pebbles: 12, streak: 9, best: 14, lastDone: '2026-12-07', sessions: 30, hue: 'blue', lv: L(2), work: { pike: 9 }, top: { pike: 13 }, favs: { quads: 2 }, pb: { pushup: 21 } } });
  await run(a.page, 200); await a.page.locator('#nav [data-tab="you"]').click(); await run(a.page, 300);
  await a.page.locator('#you [data-a="backup"]').scrollIntoViewIfNeeded(); await a.page.locator('#you [data-a="backup"]').click(); await run(a.page, 300);
  const code = await a.page.evaluate(() => { const s = document.querySelector('.sheet'); return { kind: document.getElementById('scrim').dataset.kind, h: s.querySelector('.h1').textContent, font: parseFloat(getComputedStyle(s.querySelector('#bkIn')).fontSize), code: (() => { let c = ''; const w = navigator.clipboard; return c; })() }; });
  const made = await a.page.evaluate(() => { const C = window.SmoloCore; return typeof C.backupCode === 'function' ? C.backupCode() : ''; });
  check('You has "Back up or move my progress"; its sheet gives a code and a place to paste one (16px, so the phone does not zoom)', code.kind === 'backup' && code.h === 'Keep your progress safe' && code.font >= 16 && /^SMOLO1\.[A-Za-z0-9_-]{200,}$/.test(made), [code, made.slice(0, 30)]);
  await a.ctx.close();
  // on a fresh phone: a bad code is refused, a good one says what it holds and asks again before it replaces anything
  const b = await open(URL, { follow: true, prep: true, state: { v: 2, placed: true, based: true, pebbles: 1, streak: 0, sessions: 1 } });
  await run(b.page, 200); await b.page.locator('#nav [data-tab="you"]').click(); await run(b.page, 300);
  await b.page.locator('#you [data-a="backup"]').scrollIntoViewIfNeeded(); await b.page.locator('#you [data-a="backup"]').click(); await run(b.page, 300);
  await b.page.locator('#bkIn').fill('SMOLO1.notacode!!'); await b.page.locator('.sheet [data-a="restore"]').click(); await run(b.page, 100);
  const bad = await b.page.evaluate(() => document.getElementById('bkMsg').textContent), still1 = (await ls(b.page)).pebbles;
  await b.page.locator('#bkIn').fill('  ' + made.slice(0, 60) + '\n' + made.slice(60) + ' '); await b.page.locator('.sheet [data-a="restore"]').click(); await run(b.page, 100);
  const ask = await b.page.evaluate(() => ({ msg: document.getElementById('bkMsg').textContent, btn: document.querySelector('.sheet [data-a="restore"]').textContent })), still2 = (await ls(b.page)).pebbles;
  await b.page.locator('.sheet [data-a="restore"]').click(); await run(b.page, 400);
  const o = await ls(b.page), shown = await b.page.evaluate(() => ({ sheet: !document.getElementById('scrim').hidden, streakChip: document.getElementById('streakN').textContent, tab: document.querySelector('#nav [aria-current="page"]').dataset.tab }));
  check('a code that does not read is refused and nothing changes', /didn’t work/.test(bad) && still1 === 1, [bad, still1]);
  check('a good code, pasted with stray spaces and a line break, says what it holds and asks before replacing', /^This code holds 12 pebbles and a 9-day streak\. Restoring replaces what is on this phone\.$/.test(ask.msg) && ask.btn === 'Replace my progress' && still2 === 1, [ask, still2]);
  check('the second tap restores everything: pebbles, bests, working amounts and favorites', o.pebbles === 12 && o.best === 14 && o.work.pike === 9 && o.top.pike === 13 && o.favs.quads === 2 && o.pb.pushup === 21 && o.epoch >= 1 && !shown.sheet && shown.streakChip === '9' && shown.tab === 'today', [o.pebbles, o.work, o.favs, o.epoch, shown]);
  await b.ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
