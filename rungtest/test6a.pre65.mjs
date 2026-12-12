import { browser, open, shot as rawShot, run, ls, nudge, twist, playThrough, check, finish, knobBox, still, step, val, checkin } from './lib6.mjs';
const PAGE = 'file:///home/claude/rung-web/dist-artifact/index.html';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const kind = page => page.locator('#scrim').getAttribute('data-kind');
const tile = (page, n) => page.locator('.tile[data-open="' + n + '"] .tile-v').textContent();
const chip = (page, dial, i) => page.locator('.tap[data-for="' + dial + '"][data-set="' + i + '"]');
// Record every vibration the page asks for.
const spyVibrate = ctx => ctx.addInitScript(() => { window.__vib = []; try { Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value: function (p) { window.__vib.push(p); return true; } }); } catch (e) {} });
const vib = page => page.evaluate(() => window.__vib.slice());

// ---------- plan builder: every dial combination gives a sane workout ----------
{
  const { ctx, page } = await open(PAGE);
  const out = await page.evaluate(() => {
    const C = window.RungCore, bad = [], seen = {}; let n = 0, worst = 0, exact = 0, mixes = 0, rounds = 0;
    for (const lvl of [0, 4, 6, 10, 19]) for (const I of [.6, 1, 1.6]) for (const mins of [0].concat(C.TIMES)) for (const f of C.FOCI) for (const g of C.GEARS) for (const s of C.STYLES) for (const rung of [1, 3, 7, 13, 19]) {
      const st = Object.assign(C.fresh(), { rung: lvl, intensity: I, placed: true }); st.tune = { mins, focus: f[0], gear: g[0], style: s[0], seed: rung % 3 };
      const p = C.buildPlan(st, rung, true), tag = [lvl, I, mins, f[0], g[0], s[0], rung].join('/'); n++;
      const restAt = C.restMins(C.RUNGS[rung - 1], I), target = mins && mins !== restAt ? mins : restAt, coach = target === restAt && f[0] === 'auto' && g[0] === 'none' && s[0] === 'strength';
      // 0.8.0: three kinds of plan. The coach's single pass; the rung's own moves in rounds when only the time dial is turned; a mix when another dial is.
      const timeOnly = !coach && f[0] === 'auto' && g[0] === 'none' && s[0] === 'strength', kind = coach ? 'coach' : timeOnly ? 'rounds' : 'mix';
      if (p.kind !== kind || p.mix !== (kind === 'mix')) bad.push(tag + ' kind ' + p.kind + ' mix ' + p.mix);
      if (kind !== 'coach' && s[0] === 'strength') {
        if (p.steps.length !== p.warm + p.rounds * p.per) bad.push(tag + ' not whole rounds');
        if (Math.abs(p.secs - target * 60) > 45 || p.mins !== target) bad.push(tag + ' misses the minute ' + (p.secs / 60).toFixed(1));
        const one = p.steps.slice(p.warm, p.warm + p.per).map(x => x.id + x.amt).join();
        for (let r = 1; r < p.rounds; r++) if (p.steps.slice(p.warm + r * p.per, p.warm + (r + 1) * p.per).map(x => x.id + x.amt).join() !== one) bad.push(tag + ' round ' + (r + 1) + ' differs');
        if (p.steps.some((x, i) => x.round !== (i < p.warm ? 0 : Math.floor((i - p.warm) / p.per) + 1))) bad.push(tag + ' round numbers');
        if (kind === 'rounds' && p.rounds > 1) rounds++;
      } else if (p.rounds !== 1) bad.push(tag + ' rounds on a single pass');
      if (!p.steps.length || p.steps.length > 80) bad.push(tag + ' steps ' + p.steps.length);
      p.steps.forEach(x => {
        if (!x.mv || !C.FIGS[x.mv.fig]) bad.push(tag + ' no figure for ' + x.id);
        if (!(x.amt > 0)) bad.push(tag + ' amount ' + x.id + ' ' + x.amt);
        if (p.mix && s[0] === 'stretch' && !C.STRETCH[x.id]) bad.push(tag + ' non-stretch ' + x.id);
        if (p.mix && s[0] === 'strength' && C.STRETCH[x.id]) bad.push(tag + ' stretch in strength ' + x.id);
        const need = (C.MIX[x.id] || {}).gear || 'none';
        if (p.mix && s[0] === 'strength' && need !== 'none' && g[0] !== 'gym' && need !== g[0]) bad.push(tag + ' wrong equipment ' + x.id);
        const m = C.MIX[x.id];
        if (p.mix && m && (lvl < (m.min || 0) || lvl > (m.max == null ? 99 : m.max))) bad.push(tag + ' level gate ' + x.id);
        seen[x.id] = 1;
      });
      if (p.mix) { const off = Math.abs(p.mins - target); worst = Math.max(worst, off); if (off > 1) bad.push(tag + ' minutes ' + p.mins + ' steps ' + p.steps.length); if (off === 0) exact++; mixes++; }
      const again = C.buildPlan(st, rung, true);
      if (again.steps.map(x => x.id + x.amt).join() !== p.steps.map(x => x.id + x.amt).join()) bad.push(tag + ' not repeatable');
      const locked = C.buildPlan(st, rung, false);
      if (locked.steps.some(x => C.STRETCH[x.id] || ((C.MIX[x.id] || {}).gear || 'none') !== 'none')) bad.push(tag + ' plus dial leaked when locked');
    }
    // the harder moves show up at the higher levels
    for (let l = 1; l < 4; l++) for (const rung of [1, 3, 7, 9, 13, 14, 18, 19]) { const st = Object.assign(C.fresh(), { rung: rung - 1, placed: true }); st.lv = { push: l, legs: l, core: l, cardio: l }; C.buildPlan(st, rung, true).steps.forEach(x => { seen[x.id] = 1; }); st.tune = { mins: 10, focus: 'upper', gear: 'none', style: 'strength', seed: 0 }; C.buildPlan(st, rung, true).steps.forEach(x => { seen[x.id] = 1; }); }
    // since 0.20.0 some moves belong to favorite workouts only: a favorite's own plan reaches them
    C.ROUTINES.forEach(rt => C.routinePlan(rt, C.fresh()).steps.forEach(x => { seen[x.id] = 1; }));
    Object.keys(C.LADDER).forEach(k => { if (seen[k]) seen[C.LADDER[k]] = 1; });   // since 0.24.0: a step above a reachable move is reached by stepping up (steps.mjs builds such plans)
    const unused = Object.keys(C.MOVES).filter(id => !seen[id]);
    const st0 = Object.assign(C.fresh(), { placed: true }), p0 = C.buildPlan(st0, 1, true);
    const asWritten = p0.steps.map(x => x.id + ':' + x.amt).join() === C.RUNGS[0].m.map(m => m[0] + ':' + C.dose(m[1], C.MOVES[m[0]].kind, 1)).join() && p0.mins === C.estMinutes(C.RUNGS[0], 1);
    const old = C.normalize({ placed: true, rung: 3, sound: false }), off = C.normalize({ placed: true, haptics: false });
    return { n, bad: bad.slice(0, 12), badCount: bad.length, worst, unused, asWritten, hapticsDefault: old.haptics === true && old.sound === false && C.fresh().haptics === true && off.haptics === false };
  });
  check('plan builder: ' + out.n + ' dial combinations all valid', out.badCount === 0, out.bad);
  check('plan builder: minutes within 1 of the time dial (worst ' + out.worst + ')', out.worst <= 1);
  check('plan builder: every move is reachable', out.unused.length === 0, out.unused);
  check('coach\'s pick is the rung as written', out.asWritten);
  check('saved progress from v1 loads, vibration defaults to on', out.hapticsDefault);
  await ctx.close();
}

// ---------- first run, Today, the dials ----------
{
  const { ctx, page } = await open(PAGE, { setup: spyVibrate });
  check('first open asks the one starting question', await kind(page) === 'placement');
  await shot(page, 'a00-first-open');
  await checkin(page); await run(page, 50);
  check('Today is the first screen, in the middle of five tabs', !(await page.locator('#tab-today').isHidden()) && await page.locator('#nav [data-tab]').count() === 5 && (await page.locator('#nav [data-tab]').nth(2).getAttribute('data-tab')) === 'today' && (await page.locator('#nav [aria-current="page"]').getAttribute('data-tab')) === 'today');
  check('both free dials are on Today with their values', await page.locator('#dialsMain .knob').count() === 2 && await val(page, 'time') === '3 min' && await val(page, 'intensity') === 'Level 5', [await val(page, 'time'), await val(page, 'intensity')]);
  check('each dial shows its value, its name and minus and plus buttons', (await page.locator('.dial[data-dial="time"] .k-num').textContent()) === '3' && (await page.locator('.dial[data-dial="time"] .k-unit').textContent()) === 'min' && (await page.locator('.dial[data-dial="time"] .k-label').textContent()) === 'Time' && await page.locator('.dial[data-dial="time"] .k-step').count() === 2 && (await page.locator('.dial[data-dial="intensity"] .k-unit').textContent()) === 'of 11');
  check('three Plus dials sit beside them as buttons', await page.locator('#tiles .tile').count() === 3 && await tile(page, 'focus') === 'Coach’s pick' && await tile(page, 'gear') === 'No equipment' && await tile(page, 'style') === 'Strength', [await tile(page, 'focus'), await tile(page, 'gear'), await tile(page, 'style')]);
  check('the plan line sits with Start', (await page.locator('.cta #tSum').textContent()) === '5 moves, about 3 min' && (await page.locator('.cta #todayBtn').textContent()) === 'Start workout' && /coach/i.test(await page.locator('#tNote').textContent()), await page.locator('#tSum').textContent());
  check('progress line names the rung and the section', (await page.locator('#todayEye').textContent()) === 'Rung 1' && (await page.locator('#todaySec').textContent()) === 'Ground floor' && await page.locator('#progBar i').count() === 10 && await page.locator('#progBar i.now').count() === 1);
  check('a new climber gets the one-time hint that the knob turns', await page.locator('.dial[data-dial="time"] .k-cap.hint').count() === 1);
  await shot(page, 'a01-today');
  // plus button: from the rest notch (the coach's 3 minutes) to 5
  let v0 = (await vib(page)).length;
  await step(page, 'time', 1);
  let s = await ls(page);
  check('plus button: time goes from the coach’s 3 to 5', s.tune.mins === 5 && await val(page, 'time') === '5 min' && (await page.locator('.dial[data-dial="time"] .k-num').textContent()) === '5', s.tune);
  check('one tap is one notch and one short vibration', (await vib(page)).length === v0 + 1 && (await vib(page)).pop() === 12, await vib(page));
  check('plan line follows the time dial: two rounds of the rung’s moves', (await page.locator('#tSum').textContent()) === '2 rounds of 4 moves, 5 min', await page.locator('#tSum').textContent());
  check('turning a dial is remembered as having found the dials', s.seenDials === true);
  check('the note now offers the way back to the coach’s pick', /The coach’s moves, in rounds/.test(await page.locator('#tNote').textContent()) && await page.locator('#mixReset').count() === 1);
  // tap either side of the knob
  await nudge(page, 'time', -1);
  check('tap on the left of a knob: one notch down, back to the coach’s time', (await ls(page)).tune.mins === 0 && await val(page, 'time') === '3 min' && /Coach’s pick/.test(await page.locator('#tNote').textContent()), [(await ls(page)).tune.mins, await val(page, 'time')]);
  { const b = await knobBox(page, 'time'); await page.touchscreen.tap(b.x + b.width * .8, b.y + b.height / 2); await run(page, 40); }
  check('finger tap on the right of a knob: exactly one notch up', (await ls(page)).tune.mins === 5, (await ls(page)).tune.mins);
  await page.locator('.tap[data-for="time"][data-step="1"] .hx').tap(); await run(page, 40);
  check('finger tap on the plus button: exactly one notch up', (await ls(page)).tune.mins === 10, (await ls(page)).tune.mins);
  await step(page, 'time', -1);
  // twist intensity clockwise by two notches (27 degrees each)
  v0 = (await vib(page)).length;
  await twist(page, 'intensity', 60);
  s = await ls(page);
  check('twist: intensity up two notches to level 7', Math.abs(s.intensity - 1.2) < 1e-9, s.intensity);
  check('twist: one vibration per notch', (await vib(page)).length === v0 + 2, (await vib(page)).slice(v0));
  await twist(page, 'intensity', -400);
  s = await ls(page);
  check('twist: hard left stops at level 1', Math.abs(s.intensity - .6) < 1e-9, s.intensity);
  await twist(page, 'intensity', 120, -90);
  s = await ls(page);
  check('twist: comes back up at once from the stop (4 notches)', Math.abs(s.intensity - 1) < 1e-9, s.intensity);
  // end stop
  await step(page, 'time', -1); v0 = (await vib(page)).length; await step(page, 'time', -1);
  check('end stop: the dial stays, with a firmer bump', (await ls(page)).tune.mins === 0 && await val(page, 'time') === '3 min' && (await vib(page)).slice(v0).join() === '24', (await vib(page)).slice(v0));
  await step(page, 'time', 1, 2);
  // keyboard
  await page.locator('.dial[data-dial="time"] .knob').focus(); await page.keyboard.press('End'); await run(page, 30);
  check('keys: End takes time to 30', (await ls(page)).tune.mins === 30);
  await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowUp'); await run(page, 30);
  check('keys: arrows step it', (await ls(page)).tune.mins === 10);
  // body part sheet
  await page.locator('.tile[data-open="focus"]').click(); await run(page, 100);
  check('body part opens a sheet with its dial and every option', await kind(page) === 'dial' && await page.locator('#scrim .knob').count() === 1 && await page.locator('#scrim .optchip').count() === 14 && (await page.locator('#scrim .optchip[aria-pressed="true"]').textContent()) === 'Coach’s pick');
  await shot(page, 'a02-dial-body');
  await chip(page, 'focus', 3).click(); await run(page, 30);
  s = await ls(page);
  check('chip: body part to legs, knob and tile follow', s.tune.focus === 'legs' && await val(page, 'focus') === 'All legs' && await tile(page, 'focus') === 'All legs' && (await page.locator('#scrim .optchip[aria-pressed="true"]').textContent()) === 'All legs', s.tune);
  await page.locator('.dial[data-dial="focus"] .knob').focus(); await page.keyboard.press('ArrowRight'); await run(page, 30);
  check('keys in the sheet: on to front legs, chips follow', (await ls(page)).tune.focus === 'quads' && (await page.locator('#scrim .optchip[aria-pressed="true"]').textContent()) === 'Front legs');
  await nudge(page, 'focus', -1);
  check('tap on the sheet knob: back to legs', (await ls(page)).tune.focus === 'legs');
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 30);
  check('Done closes the sheet at once', await page.locator('#scrim').isHidden() && await kind(page) === '');
  check('a copy of the sheet plays the way out, then goes', await page.locator('.scrim.out').count() === 1);
  await run(page, 400);
  check('the copy is removed', await page.locator('.scrim.out').count() === 0);
  // equipment sheet
  await page.locator('.tile[data-open="gear"]').click(); await run(page, 100);
  await chip(page, 'gear', 1).click(); await run(page, 30);
  check('chip: equipment to dumbbells', (await ls(page)).tune.gear === 'db' && (await page.locator('.dial[data-dial="gear"] .knob').getAttribute('aria-valuetext')) === 'Dumbbells');
  await nudge(page, 'gear', 1, 4);
  check('equipment stops at full gym', (await ls(page)).tune.gear === 'gym');
  await shot(page, 'a03-dial-gear-gym');
  await nudge(page, 'gear', -1, 2);
  await page.keyboard.press('Escape'); await run(page, 400);
  check('escape closes the sheet', await page.locator('#scrim').isHidden() && await tile(page, 'gear') === 'Dumbbells');
  // the moves
  await page.locator('#mixBtn').click(); await run(page, 100);
  const rows = await page.locator('#tList li span').allTextContents();
  check('See the moves lists the workout', await kind(page) === 'moves' && rows.length > 3 && /rounds of \d moves, 10 min/.test(await page.locator('#mSum').textContent()) && await page.locator('#tList li.rhead').count() === 1, rows);
  check('mix has dumbbell leg moves', rows.some(r => /Goblet squat|Dumbbell/.test(r)), rows);
  await shot(page, 'a04-moves');
  await page.locator('#tShuffle').click(); await run(page, 30);
  check('shuffle changes the seed', (await ls(page)).tune.seed === 1);
  await page.keyboard.press('Escape'); await run(page, 400);
  // stretch
  await page.locator('.tile[data-open="style"]').click(); await run(page, 100);
  await chip(page, 'style', 1).click(); await run(page, 30);
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 400);
  s = await ls(page);
  check('style to stretch', s.tune.style === 'stretch' && await tile(page, 'style') === 'Stretch');
  check('stretch dims intensity and equipment', await page.locator('.dial[data-dial="intensity"]').evaluate(e => e.classList.contains('off')) && await page.locator('.tile[data-open="gear"]').evaluate(e => e.classList.contains('off')) && (await page.locator('.dial[data-dial="intensity"] .k-unit').textContent()) === 'not used');
  const before = (await ls(page)).intensity; await step(page, 'intensity', 1); await nudge(page, 'intensity', 1);
  check('a dimmed dial does not turn, and says why', (await ls(page)).intensity === before && /Stretch sessions do not use the intensity dial/.test(await page.locator('#toast').textContent()));
  await page.locator('.tile[data-open="gear"]').click(); await run(page, 50);
  check('a dimmed tile does not open', await page.locator('#scrim').isHidden() && /do not use equipment/.test(await page.locator('#toast').textContent()));
  await shot(page, 'a05-today-stretch');
  await page.locator('.tile[data-open="style"]').click(); await run(page, 100); await nudge(page, 'style', -1); await page.keyboard.press('Escape'); await run(page, 400);
  check('back to strength', (await ls(page)).tune.style === 'strength' && !(await page.locator('.dial[data-dial="intensity"]').evaluate(e => e.classList.contains('off'))));
  // one tap back to the coach's pick
  const lvl = (await ls(page)).intensity;
  await page.locator('#mixReset').click(); await run(page, 50);
  s = await ls(page);
  check('Use the coach’s pick resets time, body part, equipment and style, not intensity', s.tune.mins === 0 && s.tune.focus === 'auto' && s.tune.gear === 'none' && s.tune.style === 'strength' && s.intensity === lvl && await val(page, 'time') === '3 min' && await tile(page, 'focus') === 'Coach’s pick' && await tile(page, 'gear') === 'No equipment' && /Coach’s pick. Turn Time up to add rounds/.test(await page.locator('#tNote').textContent()) && (await page.locator('#tSum').textContent()) === '5 moves, about 3 min', s.tune);
  await step(page, 'time', 1, 2);
  await page.locator('.tile[data-open="focus"]').click(); await run(page, 100); await chip(page, 'focus', 3).click(); await page.keyboard.press('Escape'); await run(page, 400);
  await page.locator('.tile[data-open="gear"]').click(); await run(page, 100); await chip(page, 'gear', 1).click(); await page.keyboard.press('Escape'); await run(page, 400);
  check('and the mix can be set again', (await ls(page)).tune.mins === 10 && (await ls(page)).tune.focus === 'legs' && (await ls(page)).tune.gear === 'db');
  // vibration setting
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 50);
  await page.locator('#you [data-a="haptics"]').click(); await run(page, 50);
  check('vibration can be turned off in settings', (await ls(page)).haptics === false && (await page.locator('#you [data-a="haptics"] .sw').getAttribute('aria-label')) === 'Off' && await page.locator('#you [data-a="haptics"] .sw.on').count() === 0 && await page.locator('#app.nohx').count() === 1);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 50);
  v0 = (await vib(page)).length; await step(page, 'time', 1); await step(page, 'time', -1);
  check('off means off: no vibration asked for', (await vib(page)).length === v0 && (await ls(page)).tune.mins === 10);
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 50); await page.locator('#you [data-a="haptics"]').click(); await run(page, 50);
  check('and back on', (await ls(page)).haptics === true && await page.locator('#app.nohx').count() === 0);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 50);
  // start from the moves sheet
  await page.locator('#mixBtn').click(); await run(page, 100);
  await page.locator('#tStart').click(); await run(page, 200);
  check('session opens from the moves sheet', !(await page.locator('#session').isHidden()) && await page.locator('#scrim').isHidden());
  await shot(page, 'a06-session-first-move');
  const segs = await page.locator('#sSegs i').count();
  let shotGear = false;
  for (let i = 0; i < 6 && !shotGear; i++) {
    if (await page.locator('#stage .gear, #stage .plate').count()) { await run(page, 700); await shot(page, 'a07-session-dumbbell-move'); shotGear = true; break; }
    if (await page.locator('#session [data-a="done"]').count()) await page.locator('#session [data-a="done"]').click();
    else if (await page.locator('#session [data-a="start"]').count()) { const n = parseInt(await page.locator('#doseN').textContent(), 10); await page.locator('#session [data-a="start"]').click(); await run(page, 3200 + n * 1000 + 400); }
    if (await page.locator('#session [data-a="skiprest"]').count()) await page.locator('#session [data-a="skiprest"]').click();
    await run(page, 60);
  }
  check('a dumbbell move shows its weights', shotGear);
  const end = await playThrough(page);
  check('ten-minute mix runs to the last question (' + segs + ' moves)', end === 'feelsave', end);
  check('feel dial starts at just right', await val(page, 'feel') === 'Just right' && /stays at level 5/.test(await page.locator('#feelNote').textContent()), await page.locator('#feelNote').textContent());
  await shot(page, 'a08-feel-dial');
  await step(page, 'feel', 1, 2);
  check('Harder twice: too hard promises two notches down', await val(page, 'feel') === 'Too hard' && /down two notches to level 3/.test(await page.locator('#feelNote').textContent()), await page.locator('#feelNote').textContent());
  await nudge(page, 'feel', -1);
  check('tap on the feel knob: a bit hard', await val(page, 'feel') === 'A bit hard');
  await page.locator('#session [data-a="feelsave"]').click(); await run(page, 900);
  s = await ls(page);
  check('a bit hard: intensity one notch down, rung climbed', Math.abs(s.intensity - .9) < 1e-9 && s.rung === 1 && s.sessions === 1 && s.streak === 1, { i: s.intensity, r: s.rung });
  check('xp follows the clock: ten for each of the 10 planned minutes', s.xp === 100, s.xp);
  await shot(page, 'a10-reward');
  await page.locator('#session [data-a="close"]').click(); await run(page, 100);
  check('after a workout you land on Today, the main page', !(await page.locator('#tab-today').isHidden()) && (await page.locator('#nav [aria-current="page"]').getAttribute('data-tab')) === 'today');
  await page.locator('#nav [data-tab="ladder"]').click(); await run(page, 100);
  check('the ladder has the rung ticked', await page.locator('.rung.done').count() === 1 && (await page.locator('.rung.now').getAttribute('data-n')) === '2');
  check('ladder rows use the mix label and its minutes', /^All legs, 10 min$/.test(await page.locator('.rung.now .s').textContent()), await page.locator('.rung.now .s').textContent());
  check('the ladder shows this floor and the next: twenty rungs, a bonus rung at every fifth, nothing that is a test', await page.locator('.landing').count() === 2 && await page.locator('.rung').count() === 20 && await page.locator('.rung.bonus').count() === 4 && await page.locator('.rung.check').count() === 0);
  await shot(page, 'a11-ladder-after');
  // repeat a climbed rung, start the next from the ladder
  await page.locator('.rung.done').click(); await run(page, 50);
  check('a climbed rung offers a repeat', await kind(page) === 'rung' && /Repeat this rung/.test(await page.locator('#scrim').textContent()));
  await page.keyboard.press('Escape'); await run(page, 400);
  await page.locator('.rung.locked').first().click(); await run(page, 50);
  check('a locked rung says what to climb first', /Climb rung 2 first/.test(await page.locator('#toast').textContent()));
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 50);
  check('Today moves on: next rung, dials kept, day done', (await page.locator('#todayEye').textContent()) === 'Rung 2' && await val(page, 'intensity') === 'Level 4' && await val(page, 'time') === '10 min' && await tile(page, 'gear') === 'Dumbbells' && (await page.locator('#todaySub').textContent()) === '' && (await page.locator('#todayBtn').textContent()) === 'Do the next rung', [await page.locator('#todayEye').textContent(), await val(page, 'intensity'), await page.locator('#todayBtn').textContent()]);
  await shot(page, 'a12-today-after');
  await page.locator('#progBtn').click(); await run(page, 50);
  check('the progress line opens the ladder', !(await page.locator('#tab-ladder').isHidden()));
  await ctx.close();
}

// ---------- a stretch session, in the dark theme ----------
{
  const st = { v: 1, epoch: 0, updatedAt: 1000, placed: true, intensity: 1, rung: 2, xp: 140, streak: 2, best: 2, saves: 1, lastDone: '2026-12-06', joined: 20792, sessions: 2, seenPlans: true, seenDials: true, tune: { mins: 3, focus: 'legs', gear: 'none', style: 'stretch', seed: 0 } };
  const { ctx, page } = await open(PAGE, { state: st, dark: true });
  check('stretch shows on Today', await tile(page, 'style') === 'Stretch' && await val(page, 'time') === '3 min' && /about 3 min/.test(await page.locator('#tSum').textContent()), await page.locator('#todaySub').textContent());
  check('no knob hint for someone who has used the dials', await page.locator('.k-cap.hint').count() === 0);
  await shot(page, 'a13-dark-today-stretch');
  await page.locator('#todayBtn').click(); await run(page, 200);
  const unit = await page.locator('#doseU').textContent();
  await shot(page, 'a14-dark-stretch-move');
  let sawSwitch = false;
  for (let g = 0; g < 40; g++) {
    if (await page.locator('#session [data-a="close"]').count()) break;
    if (await page.locator('#session [data-a="start"]').count()) {
      const n = parseInt(await page.locator('#doseN').textContent(), 10), sides = /a side/.test(await page.locator('#doseU').textContent());
      await page.locator('#session [data-a="start"]').click(); await run(page, 3200);
      if (sides) { await run(page, n * 500 + 300); if (/, right /.test(await page.locator('#doseU').textContent())) sawSwitch = true; await run(page, n * 500 + 300); } else await run(page, n * 1000 + 400);
    } else if (await page.locator('#session [data-a="skiprest"]').count()) await page.locator('#session [data-a="skiprest"]').click();
    await run(page, 60);
  }
  check('stretch session ends on the reward screen, no feel question', await page.locator('#session [data-a="close"]').count() === 1);
  check('per-side stretch calls the switch', sawSwitch, unit);
  const s = await ls(page);
  check('stretch counts for the streak and the rung', s.streak === 3 && s.rung === 3 && s.intensity === 1, { st: s.streak, r: s.rung });
  await ctx.close();
}

// ---------- outside the free season the Plus dials lock ----------
{
  const st = { v: 1, epoch: 0, updatedAt: 1000, placed: true, intensity: 1, rung: 2, xp: 140, streak: 0, best: 2, saves: 1, lastDone: '2027-03-01', joined: 20792, sessions: 2, seenPlans: true, seenDials: true, tune: { mins: 10, focus: 'legs', gear: 'db', style: 'stretch', seed: 0 } };
  const { ctx, page } = await open(PAGE, { state: st, time: '2027-03-20T10:00:00' });
  check('locked: three tiles marked Plus, free dials still work', await page.locator('.tile.locked').count() === 3 && await tile(page, 'gear') === 'Plus' && await val(page, 'time') === '10 min' && !(await page.locator('.dial[data-dial="intensity"]').evaluate(e => e.classList.contains('off'))) && /Tap one to see the plans/.test(await page.locator('#plusCap').textContent()));
  await page.locator('#mixBtn').click(); await run(page, 100);
  const rows = await page.locator('#tList li span').allTextContents();
  check('locked: the plan uses only the free dials', rows.length > 0 && !rows.some(r => /Dumbbell|Goblet|stretch|fold/i.test(r)), rows);
  await page.keyboard.press('Escape'); await run(page, 400);
  await shot(page, 'a15-today-locked');
  await page.locator('.tile[data-open="gear"]').click(); await run(page, 100);
  check('a locked tile opens the plans', await kind(page) === 'plans');
  check('plans list the dials', /Three more dials/.test(await page.locator('#scrim').textContent()) && /intensity and time dials/.test(await page.locator('#scrim').textContent()));
  await ctx.close();
}

// ---------- a check rung, and the top of the ladder ----------
{
  const st = { placed: true, intensity: 1, rung: 4, xp: 300, streak: 0, sessions: 4, seenPlans: true, seenDials: true, tune: { mins: 20, focus: 'legs', gear: 'none', style: 'strength', seed: 0 } };
  const { ctx, page } = await open(PAGE, { state: st });
  check('rung 5 is a bonus rung: the dials still apply, and the Start button shows double XP', (await page.locator('#todayTitle').textContent()) === 'Bonus rung' && (await page.locator('#tSum').textContent()) === '4 rounds of 7 moves, 20 min' && (await page.locator('#todayBtn').getAttribute('data-xp')) === '+400 XP' && await page.locator('#todayBtn.dbl').count() === 1, [await page.locator('#tSum').textContent(), await page.locator('#todayBtn').getAttribute('data-xp')]);
  await shot(page, 'a16-today-check');
  await ctx.close();
  const top = await open(PAGE, { state: Object.assign({}, st, { rung: 20 }) });
  check('the ladder has no top: after rung 20 comes rung 21, on the second floor', (await top.page.locator('#todayEye').textContent()) === 'Rung 21' && (await top.page.locator('#todaySec').textContent()) === 'Second floor' && (await top.page.locator('#todayTitle').textContent()) === 'Leg day' && (await top.page.locator('#todayBtn').textContent()) === 'Start workout' && await top.page.locator('#progBar i.now').count() === 1);
  await top.page.locator('#nav [data-tab="ladder"]').click(); await run(top.page, 50);
  check('and the Ladder tab shows the floors around it', await top.page.locator('.rung.done').count() === 20 && await top.page.locator('.rung').count() === 40 && (await top.page.locator('.rung.now').getAttribute('data-n')) === '21');
  await shot(top.page, 'a17-ladder-top');
  await top.ctx.close();
}

// ---------- the iPhone twist ticks, with the switch surface forced on (this browser has no switch control, so only the bookkeeping is checked) ----------
{
  const st = { placed: true, intensity: 1, rung: 6, xp: 420, streak: 3, best: 5, saves: 1, lastDone: '2026-12-06', sessions: 6, seenPlans: true, seenDials: true };
  const off = await open(PAGE, { state: st });
  check('no switch surface where the phone can vibrate on request', await off.page.locator('.hd').count() === 0);
  await off.ctx.close();
  const { ctx, page } = await open(PAGE + '?hd=1', { state: st });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(p => ({ x: Math.round(p[0]), y: Math.round(p[1]), id: 1 })) });
  const sw = dial => page.locator('.dial[data-dial="' + dial + '"] .hd input');
  const swState = dial => sw(dial).evaluate(e => ({ checked: e.checked, display: e.style.display, wide: e.style.width, left: e.style.left }));
  check('forced on: each knob on Today is covered by one switch surface', await page.locator('#dialsMain .knob .hd input').count() === 2);
  // a tap on the right of the knob
  let b = await knobBox(page, 'time');
  await page.touchscreen.tap(b.x + b.width * .8, b.y + b.height / 2); await run(page, 40);
  let after = await swState('time');
  check('tap on a covered knob: one notch, and the tap flips the switch (the tick on an iPhone)', (await ls(page)).tune.mins === 5 && after.checked === true && after.display !== 'none', [(await ls(page)).tune.mins, after]);
  await run(page, 500); after = await swState('time');
  check('the switch is put back, unflipped and knob-sized', after.checked === false && after.wide === '100%' && after.left === '0px', after);
  await page.touchscreen.tap(b.x + b.width * .2, b.y + b.height / 2); await run(page, 600);
  check('tap on the left: one notch down', (await ls(page)).tune.mins === 0);
  // a slow twist: hold, then sweep 60 degrees clockwise (two notches of intensity)
  b = await knobBox(page, 'intensity');
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width * .36, at = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  await page.evaluate(() => { window.__hdTicks = 0; });
  await touch('touchStart', [at(-90)]); await run(page, 300);
  let mid = await swState('intensity');
  check('while held, the switch sits under the finger, a quarter of the way in', mid.wide === '4000px' && Math.abs(parseFloat(mid.left) + 1000 - (at(-90)[0] - b.x)) < 8, mid);
  for (let i = 1; i <= 20; i++) { await touch('touchMove', [at(-90 + 60 * i / 20)]); await run(page, 16); }
  const ticks = await page.evaluate(() => window.__hdTicks);
  check('slow twist: two notches, two crossings asked of the switch', Math.abs((await ls(page)).intensity - 1.2) < 1e-9 && ticks === 2, [(await ls(page)).intensity, ticks]);
  mid = await swState('intensity');
  check('after an even number of ticks the finger is back on the first side', Math.abs(parseFloat(mid.left) + 1000 - (at(-30)[0] - b.x)) < 8, mid);
  await touch('touchEnd', []);
  after = await swState('intensity');
  check('letting go after a twist takes the switch away, so the lift cannot tick', after.display === 'none', after);
  await run(page, 400); after = await swState('intensity');
  check('and it comes back for the next touch', after.display !== 'none' && after.wide === '100%' && after.checked === false, after);
  // a fast flick inside the first quarter second: the dial turns, the tick is not owed afterwards
  await page.evaluate(() => { window.__hdTicks = 0; });
  await touch('touchStart', [at(-90)]);
  for (let i = 1; i <= 10; i++) { await touch('touchMove', [at(-90 - 40 * i / 10)]); }
  await touch('touchEnd', []); await run(page, 600);
  check('fast flick: the dial still turns, no late tick is played', Math.abs((await ls(page)).intensity - 1.1) < 1e-9 && await page.evaluate(() => window.__hdTicks) === 0, (await ls(page)).intensity);
  // the end stop asks for a tick too
  await page.evaluate(() => { window.__hdTicks = 0; });
  await touch('touchStart', [at(-90)]); await run(page, 300);
  for (let i = 1; i <= 30; i++) { await touch('touchMove', [at(-90 - 300 * i / 30)]); await run(page, 16); }
  await touch('touchEnd', []); await run(page, 600);
  check('twist to the stop: level 1, a tick per notch on the way', Math.abs((await ls(page)).intensity - .6) < 1e-9 && await page.evaluate(() => window.__hdTicks) >= 5, await page.evaluate(() => window.__hdTicks));
  // sheet and feel knobs are covered too
  await page.locator('.tile[data-open="focus"]').click(); await run(page, 100);
  check('a Plus dial in its sheet is covered too', await page.locator('#scrim .knob .hd input').count() === 1);
  b = await knobBox(page, 'focus'); await page.touchscreen.tap(b.x + b.width * .8, b.y + b.height / 2); await run(page, 600);
  check('and a tap on it steps it once', (await ls(page)).tune.focus === 'full', (await ls(page)).tune.focus);
  await page.keyboard.press('Escape'); await run(page, 400);
  // stretch: a dial that is not in use loses its surface; vibration off removes them all
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 50); await page.locator('#you [data-a="haptics"]').click(); await run(page, 50);
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 50);
  check('vibration off: the surfaces are gone and the knob is touched directly', await page.locator('.dial[data-dial="time"] .hd').evaluate(e => getComputedStyle(e).display) === 'none');
  b = await knobBox(page, 'time'); await page.touchscreen.tap(b.x + b.width * .8, b.y + b.height / 2); await run(page, 100);
  check('and the knob still works', (await ls(page)).tune.mins === 5, (await ls(page)).tune.mins);
  await ctx.close();
}
finish();
await browser.close();
