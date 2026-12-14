import { APP_URL } from './where.mjs';
// Circuits (0.8.0): past the coach's single pass, a workout is whole rounds of the same moves with a checkpoint between rounds.
import { browser, open, check, finish, run, ls, shot as rawShot, still, playThrough, errors, step, tapScreen, noLead } from './lib6.mjs';
noLead();   // 0.30.2: workouts here open on the first move (the start screen is tested in lead.mjs)
const URL = process.argv[2] || APP_URL;
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
// Since 0.17.0 a rest shows REST and Skip only, so a test holds a rest the way leaving the app does.
const hold = page => page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
const snap = page => page.evaluate(() => { const q = s => document.querySelector('#session ' + s); return { top: q('#sCount').textContent, eye: q('.eyebrow') ? q('.eyebrow').textContent : '', name: q('.s-name') ? q('.s-name').textContent : '', n: q('#doseN') ? q('#doseN').textContent : '', u: q('.dose span') ? q('.dose span').textContent : '', acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join(','), segs: [...document.querySelectorAll('#sSegs i')].map(i => (i.classList.contains('rs') ? '|' : '') + (i.classList.contains('on') ? '#' : i.classList.contains('cur') ? 'o' : '.')).join(''), pips: [...document.querySelectorAll('.pips i')].map(i => i.className || '-').join(','), paused: document.getElementById('session').classList.contains('paused'), scroll: q('.s-body').scrollHeight - q('.s-body').clientHeight, stageH: q('.stage') ? q('.stage').offsetHeight : 0 }; });
const until = async (page, pred, slice = 100) => { for (let i = 0; i < 6000; i++) { const s = await snap(page); if (pred(s)) return s; await run(page, slice); } throw new Error('the screen never got there'); };
const tap = async (page, a) => { for (let k = 0; k < 20 && !(await page.locator('#session [data-a="' + a + '"]').count()); k++) await run(page, 200);   // 0.29.1: the buttons and zones wait while Smolo goes into the body
  await page.locator('#session [data-a="' + a + '"]').click(); await run(page, ['skip', 'done', 'stophold', 'maxdone', 'skiprest', 'start'].includes(a) ? 1300 : 120); };   // 0.29.1: Smolo goes out of the body (520 ms) or into it (1 s)
// In tap-when-done mode: finish every move of the round in hand, skipping the 10-second rests, and stop at the checkpoint (or the last question).
const playRound = async page => { for (let g = 0; g < 60; g++) { const s = await snap(page); if (s.top === 'Checkpoint' || /feelsave|close/.test(s.acts)) return s; if (/stophold/.test(s.acts)) await tap(page, 'stophold'); else if (/savecount/.test(s.acts)) { await tap(page, 'plus5'); await tap(page, 'savecount'); } else if (/counted/.test(s.acts)) await tap(page, 'counted'); else if (/maxdone/.test(s.acts)) { await run(page, 9000); await tap(page, 'maxdone'); } else if (/\bdone\b/.test(s.acts)) await tap(page, 'done'); else if (/start/.test(s.acts)) { await tap(page, 'start'); await run(page, 3200 + (parseInt(s.n, 10) || 30) * 1000 + 300); } else if (/skiprest/.test(s.acts)) await tap(page, 'skiprest'); else await run(page, 300); } throw new Error('round never ended'); };

// ---------- the rules ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => {
    const C = window.SmoloCore, bad = [], rows = [];
    const plan = (rung, lv, I, tune) => C.buildPlan(C.normalize({ v: 2, capped: true, mode: 'custom', placed: true, floorShort: true, intensity: I, pebbles: rung - 1, lv: { push: lv, legs: lv, core: lv, cardio: lv }, tune }), rung);
    let n = 0, multi = 0, maxR = 0, maxSteps = 0;
    for (let rung = 1; rung <= 20; rung++) { if (C.WRITTEN[rung - 1].check) { if (plan(rung, 0, 1, { mins: 20 }).rounds !== 1) bad.push('check rung ' + rung + ' got rounds'); continue; }
      for (const lv of [0, 2]) for (const I of [.6, 1, 1.6]) {
        const written = C.WRITTEN[rung - 1].m.map(m => C.variantOf(m[0], C.normalize({ capped: true, lv: { push: lv, legs: lv, core: lv, cardio: lv } }))[0]), rest = C.restMins(C.WRITTEN[rung - 1], I, C.normalize({ capped: true, lv: { push: lv, legs: lv, core: lv, cardio: lv } }));
        let prev = 0;
        for (const mins of C.TIMES) { if (mins === rest) { prev = plan(rung, lv, I, { mins }).steps.length; continue; }
          const p = plan(rung, lv, I, { mins }); n++; if (p.rounds > 1) multi++; maxR = Math.max(maxR, p.rounds); maxSteps = Math.max(maxSteps, p.steps.length);
          const tag = 'r' + rung + ' L' + lv + ' I' + I + ' ' + mins + 'min';
          if (p.kind !== 'rounds') bad.push(tag + ' kind ' + p.kind);
          const warm = p.steps.slice(0, p.warm).map(x => x.id), round = p.steps.slice(p.warm, p.warm + p.per).map(x => x.id), own = written.slice(warm.length ? 1 : 0);
          if (p.warm && warm[0] !== written[0]) bad.push(tag + ' warm-up is not the rung’s');
          if (round.slice(0, Math.min(own.length, p.per)).join() !== own.slice(0, Math.min(own.length, p.per)).join()) bad.push(tag + ' round does not open with the rung’s moves: ' + round.join() + ' vs ' + own.join());
          if (!!p.extra !== (p.per > own.length)) bad.push(tag + ' extra flag');
          if (mins > rest && p.steps.length < prev) bad.push(tag + ' fewer moves than the notch below');
          prev = p.steps.length;
        }
      } }
    const p5 = plan(1, 0, 1, { mins: 5 }), p10 = plan(1, 0, 1, { mins: 10 }), st = plan(1, 0, 1, { mins: 15, style: 'stretch' }), mix = plan(1, 0, 1, { mins: 10, focus: 'legs', gear: 'db' });
    const f = C.fitRounds([20, 20, 20, 20, 20, 20], 40, 600, 10, 30, 5);
    return { bad: bad.slice(0, 10), badN: bad.length, n, multi, maxR, maxSteps, p5: [p5.rounds, p5.per, p5.warm, p5.extra, p5.steps.length, p5.mins, p5.steps.slice(1, 5).map(x => x.id).join()], p10: [p10.rounds, p10.per, p10.extra, p10.steps.length], st: [st.rounds, st.kind, st.style], mix: [mix.kind, mix.rounds > 1, mix.steps.length === mix.warm + mix.rounds * mix.per], fit: [f.k, f.r, +f.s.toFixed(2)] };
  });
  check('rules: only the time dial turned gives the rung’s own moves in rounds (' + r.n + ' plans, ' + r.multi + ' with more than one round)', r.badN === 0, r.bad);
  check('rules: rung 1 at 5 minutes is 2 rounds of its 4 moves after the warm-up, nothing added', r.p5.join() === '2,4,1,false,9,5,squat,incline,bridge,plank', r.p5);
  check('rules: at 10 minutes a round grows to 5 moves, 3 rounds', r.p10.join() === '3,5,true,16', r.p10);
  check('rules: a stretch stays one pass; a mix is a circuit too', r.st.join() === '1,mix,stretch' && r.mix.join() === 'mix,true,true', [r.st, r.mix]);
  check('rules: rounds stay between 1 and 16, and a workout never runs past 80 moves', r.maxR <= 16 && r.maxSteps <= 80, [r.maxR, r.maxSteps]);
  check('rules: the fit prefers amounts close to as written (six 20-second moves, 10 minutes: 3 rounds of 5)', r.fit[0] === 5 && r.fit[1] === 3 && r.fit[2] > .9 && r.fit[2] < 1.2, r.fit);
  await ctx.close();
}

// ---------- Today, the dial and the move list ----------
{
  const { page, ctx } = await open(URL, { state: base, viewport: { width: 393, height: 659 } });
  const sum = () => page.locator('#tSum').textContent(), note = () => page.locator('#tNote').textContent();
  check('at rest: the coach’s single pass, and a pointer to rounds', await sum() === '5 moves, about 3 min' && (await note()) === 'Smolo’s pick. Turn Time up to add rounds.', [await sum(), await note()]);
  const cta0 = await page.evaluate(() => document.querySelector('.cta').offsetHeight);
  await step(page, 'time', 1);
  check('one notch up: 2 rounds of 4 moves, 5 min', await sum() === '2 rounds of 4 moves, 5 min' && /^Smolo’s moves, in rounds\. Back to Smolo’s pick$/.test(await note()), [await sum(), await note()]);
  await page.locator('#mixBtn').click(); await run(page, 150);
  let rows = await page.evaluate(() => [...document.querySelectorAll('#tList li')].map(li => li.classList.contains('rhead') ? '[' + li.textContent + ']' : li.querySelector('span').textContent + '=' + li.querySelector('b').textContent));
  check('See the moves: the warm-up once, then one round under "2 rounds of"', rows.join(' / ') === 'High-knee march=30 sec, once / [2 rounds of] / Squat=7 reps / Incline push-up=4 reps / Glute bridge=7 reps / Forearm plank=10 sec', rows);
  check('it says a checkpoint follows each round, and offers no shuffle while the moves are all the coach’s', /A 30-second checkpoint follows each round/.test(await page.locator('#mSum').textContent()) && await page.locator('#tShuffle').isHidden());
  await page.keyboard.press('Escape'); await run(page, 400);
  await step(page, 'time', 1);
  check('10 minutes: 3 rounds of 5 moves', await sum() === '3 rounds of 5 moves, 10 min');
  check('the plan line stays on one line and the panel keeps its height', await page.evaluate(() => document.getElementById('tSum').offsetHeight) <= 24 && await page.evaluate(() => document.querySelector('.cta').offsetHeight) === cta0);
  await page.locator('#mixBtn').click(); await run(page, 150);
  const before = (await page.locator('#tList li span').allTextContents()).join();
  check('a longer round adds a move of the same kind, and that one can be shuffled', await page.locator('#tList li.tapli').count() === 6 && !(await page.locator('#tShuffle').isHidden()));
  await page.locator('#tShuffle').click(); await run(page, 60);
  const after = (await page.locator('#tList li span').allTextContents());
  check('shuffle keeps the rung’s own moves and changes only the added one', after.slice(0, 5).join() === before.split(',').slice(0, 5).join() && after.length === 6, [before, after.join()]);
  await shot(page, 'R01-moves');
  await page.keyboard.press('Escape'); await run(page, 400);
  // the readout while the dial is held
  const kb = await page.locator('.dial[data-dial="time"] .knob').boundingBox();
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down(); await run(page, 80);
  check('holding the time dial, the readout names the rounds', (await page.locator('#hudCap').textContent()) === 'min, 3 rounds', await page.locator('#hudCap').textContent());
  await page.mouse.up(); await run(page, 900);
  if ((await ls(page)).tune.mins !== 10) await step(page, 'time', -1);   // letting go on the knob's right half counts as a tap: one notch up. Put it back.
  check('still on 10 minutes', (await ls(page)).tune.mins === 10 && await sum() === '3 rounds of 5 moves, 10 min');
  await page.locator('#nav button[data-tab="trail"]').click(); await run(page, 100);
  check('the ladder row says so too', (await page.locator('.trw.now .s').textContent()) === 'Full body, 10 min', await page.locator('.trw.now .s').textContent());
  await page.locator('#nav button[data-tab="today"]').click(); await run(page, 100);
  await page.locator('#mixReset').click(); await run(page, 80);
  check('Back to Smolo’s pick returns to one pass', await sum() === '5 moves, about 3 min' && (await ls(page)).tune.mins === 0);
  for (const w of [375, 360, 320]) { const o = await open(URL, { state: Object.assign({}, base, { tune: { mins: 30 } }), viewport: { width: w, height: 640 } }); const m = await o.page.evaluate(() => ({ t: document.getElementById('tSum').textContent, h: document.getElementById('tSum').offsetHeight, w: document.documentElement.scrollWidth })); check(w + ' wide: "' + m.t + '" fits on one line', m.h <= 24 && m.w === w && m.t === (w < 350 ? '5 × 9 moves, 30 min' : '5 rounds of 9 moves, 30 min'), m); await o.ctx.close(); }
  await ctx.close();
}

// ---------- a circuit, counted by the app ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { tune: { mins: 5 } }), viewport: { width: 393, height: 659 } });
  await page.locator('#todayBtn').click(); await run(page, 200);
  let s = await snap(page);
  check('the warm-up is named, and the bar is split into the warm-up and two rounds', s.eye === 'Warm-up' && s.top === '1/9' && s.segs === 'o|....|....', s);
  await tap(page, 'skip');
  s = await snap(page);
  check('after the warm-up comes an ordinary rest, not a checkpoint', s.top === 'Rest' && s.eye === 'Next up' && s.n === '10' && !/finish/.test(s.acts), s);
  s = await until(page, x => x.u === 'get set');
  check('round 1 starts by itself: "Round 1 of 2, move 1 of 4"', s.eye === 'Round 1 of 2, move 1 of 4' && s.name === 'Squat' && s.segs === '#|o...|....', s);
  await shot(page, 'R02-round-move');
  s = await until(page, x => x.top === 'Rest');
  check('between moves of a round: a 10 second rest', s.n === '10' && s.eye === 'Next up' && /Incline push-up/.test(s.name), s);
  s = await until(page, x => x.top === 'Checkpoint', 500);
  check('the end of round 1 is a checkpoint: "Round 1 done, 1 to go"', s.eye === 'Checkpoint' && s.name === 'Round 1 done 1 to go' && s.pips === 'on,next' && s.segs === '#|####|....', s);
  const lg = await page.evaluate(() => window.SmoloCore.sfxLog().slice());
  check('a finished round is marked by a second set stone, after the move’s own (brand system: the round plays set, half a second on)', lg.slice(-2).join() === 'set,set', lg.slice(-8));
  check('it gives 30 seconds, names what comes next, and offers Skip, Back and Finish here', s.n === '30' && s.u === 'seconds, then round 2' && s.acts === 'how,finish,backstep,zpause,skiprest' && s.scroll === 0, s);
  await shot(page, 'R03-checkpoint');
  await run(page, 12000); await hold(page); await run(page, 120);
  s = await snap(page); const held = s.n;
  await run(page, 40000); s = await snap(page);
  check('a checkpoint can be held', s.paused && s.n === held && s.top === 'Checkpoint' && s.acts === 'how,finish,backstep,zpause,skiprest', s);
  await tapScreen(page); await run(page, 120);
  s = await until(page, x => x.u === 'get set');
  check('when it runs out, round 2 starts by itself', s.eye === 'Round 2 of 2, move 1 of 4' && s.name === 'Squat' && s.segs === '#|####|o...', s);
  let taps = 0, end = 'stuck';
  for (let g = 0; g < 400; g++) { s = await snap(page); if (/feelsave/.test(s.acts)) { end = 'feel'; break; } if (/done|start/.test(s.acts)) taps++; if (s.top === 'Checkpoint') taps += 100; await run(page, 1000); }
  check('round 2 runs to the last question with no tap and no further checkpoint', end === 'feel' && taps === 0, { end, taps });
  await tap(page, 'feelsave'); await run(page, 900);
  const st = await ls(page);
  check('all rounds done: the pebble drops, and the reward says the rounds', st.pebbles === 1 && /^2 rounds$/.test(await page.locator('#rstats').textContent()), [st.pebbles, await page.locator('#rstats').textContent()]);
  await shot(page, 'R04-reward');
  await ctx.close();
}

// ---------- Finish here, and leaving ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { tune: { mins: 10 } }), viewport: { width: 393, height: 659 } });
  await page.locator('#todayBtn').click(); await run(page, 200);
  await page.locator('#sQuit').click(); await run(page, 150);
  check('before any round is finished, leaving saves nothing', /Leaving loses this workout/.test(await page.locator('#scrim').textContent()) && await page.locator('#scrim [data-a="finish"]').count() === 0);
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 400);
  let s = await playRound(page);
  check('tap-when-done mode reaches the checkpoint the same way', s.top === 'Checkpoint' && s.name === 'Round 1 done 2 to go' && s.acts === 'how,finish,backstep,zpause,skiprest' && s.pips === 'on,next,-', s);
  await run(page, 31000); s = await snap(page);
  check('and after the breather the next round waits for a tap', s.eye === 'Round 2 of 3, move 1 of 5' && /done/.test(s.acts), s);
  await page.locator('#sQuit').click(); await run(page, 150);
  const txt = await page.locator('#scrim').innerText();
  check('with a round finished, the Leave sheet offers to keep it', /You’ve finished 1 round\. Finish here and it counts\./.test(txt) && await page.locator('#scrim [data-a="finish"]').count() === 1 && await page.locator('#scrim [data-a="leave"]').textContent() === 'Leave without saving', txt);
  await shot(page, 'R05-leave');
  await page.locator('#scrim [data-a="finish"]').click(); await run(page, 300);
  s = await snap(page);
  check('Finish here goes to the last question, with the bar showing how far the climber got', /feelsave/.test(s.acts) && s.segs === '#|#####|.....|.....', s);
  await tap(page, 'feelsave'); await run(page, 900);
  let st = await ls(page);
  check('the finished round counts: the pebble drops, "1 of 3 rounds done"', st.pebbles === 1 && st.sessions === 1 && /^1 of 3 rounds$/.test(await page.locator('#rstats').textContent()), [st.pebbles, await page.locator('#rstats').textContent()]);
  await page.locator('#session [data-a="close"]').click(); await run(page, 300);
  // from the checkpoint itself, two rounds in
  await page.locator('#nav [data-tab="trail"]').click(); await run(page, 100); await page.locator('.trw.now').click(); await run(page, 300);
  await playRound(page); await tap(page, 'skiprest'); s = await playRound(page);
  check('rung 2: the second checkpoint reads "Round 2 done"', /^Round 2 done/.test(s.name) && /finish/.test(s.acts), s);
  await tap(page, 'finish');
  check('Finish here at a checkpoint ends the workout there', /feelsave/.test((await snap(page)).acts));
  await tap(page, 'feelsave'); await run(page, 900);
  st = await ls(page);
  check('two rounds kept', st.pebbles === 2 && /^2 of \d rounds$/.test(await page.locator('#rstats').textContent()), await page.locator('#rstats').textContent());
  await page.locator('#session [data-a="close"]').click(); await run(page, 300);
  // too little done
  await page.locator('#nav [data-tab="trail"]').click(); await run(page, 100); await page.locator('.trw.now').click(); await run(page, 300);
  for (let g = 0; g < 30; g++) { const x = await snap(page); if (x.top === 'Checkpoint') break; if (/skiprest/.test(x.acts)) await tap(page, 'skiprest'); else await tap(page, 'skip'); }
  await tap(page, 'finish');
  check('a round skipped all the way through does not count', await page.locator('#session').isHidden() && (await ls(page)).pebbles === 2 && /Finish at least half of one round/.test(await page.locator('#toast').textContent()), await page.locator('#toast').textContent());
  // leave without saving
  await page.locator('#nav button[data-tab="trail"]').click(); await run(page, 100);
  await page.locator('#nav [data-tab="trail"]').click(); await run(page, 100); await page.locator('.trw.now').click(); await run(page, 300);
  await playRound(page);
  await page.locator('#sQuit').click(); await run(page, 150); await page.locator('#scrim [data-a="leave"]').click(); await run(page, 300);
  check('Leave without saving drops the session', await page.locator('#session').isHidden() && (await ls(page)).pebbles === 2 && (await ls(page)).sessions === 2);
  await ctx.close();
}

// ---------- the smallest screen ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: Object.assign({}, base, { tune: { mins: 30 } }), viewport: { width: 375, height: 548 } });
  await page.locator('#todayBtn').click(); await run(page, 200);
  let s = await snap(page);
  check('30 minutes: 5 rounds of 9, the bar still shows every move and each round', s.segs.split('|').length === 6 && s.top === '1/46', s);
  await tap(page, 'skip'); for (let k = 0; k < 9; k++) { await until(page, x => /skip(,|$)/.test(x.acts) && x.top !== 'Rest' && x.top !== 'Checkpoint'); await tap(page, 'skip'); }
  s = await snap(page);
  check('375x548: the checkpoint fits without scrolling', s.top === 'Checkpoint' && s.scroll === 0 && s.pips.split(',').length === 5, s);
  await shot(page, 'R06-small');
  await ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
