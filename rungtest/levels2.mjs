// Levels on screen: the check-in, the chip, the levels sheet, level-ups.
import { browser, open, check, finish, run, ls, step, val, shot as rawShot, still, playThrough, errors, checkin, gone } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const kind = page => page.locator('#scrim').getAttribute('data-kind');
const base = { v: 2, placed: true, based: true, intensity: 1, rung: 0, xp: 0, streak: 0, sessions: 0, seenPlans: true, seenDials: true };
const moves = async page => { await page.locator('#mixBtn').click(); await run(page, 150); const r = await page.locator('#tList li span').allTextContents(); await page.keyboard.press('Escape'); await run(page, 400); return r; };

// ---------- first open: five questions ----------
if (!gone('levels2: first open: five questions', 'the first open is the promise and one question since 0.26.0; v26.mjs checks it')) {
{
  const { page, ctx } = await open(URL);
  check('first open starts with the climber', await kind(page) === 'placement' && /Your streak starts today/.test(await page.locator('#scrim .h1').textContent()) && await page.locator('#scrim .charcard').count() === 6 && await page.locator('#scrim .ci-dots i').count() === 10);
  await page.locator('#scrim .charcard[data-c="rio"]').click(); await run(page, 40);
  check('then the goal', /What brings you here\?/.test(await page.locator('#scrim .h1').textContent()) && await page.locator('#scrim [data-goal]').count() === 8);
  await page.locator('#scrim [data-goal="strong"]').click(); await run(page, 40); await page.locator('#scrim [data-a="next"]').click(); await run(page, 40);
  check('then asks the check-in', /Question 1 of 5/.test(await page.locator('#scrim').textContent()) && /push.ups/.test(await page.locator('#scrim .h1').textContent()) && await page.locator('#scrim .opt').count() === 4 && (await ls(page)).char === 'rio');
  await shot(page, 'L01-checkin-1');
  await checkin(page, [3, 2, 1], false);
  check('question 4 is about activity, with Back', /How active/.test(await page.locator('#scrim .h1').textContent()) && await page.locator('#scrim [data-a="back"]').count() === 1);
  await page.locator('#scrim [data-a="back"]').click(); await run(page, 40);
  check('Back returns to the plank question with the answer kept', /plank/.test(await page.locator('#scrim .h1').textContent()) && (await page.locator('#scrim .opt[aria-pressed="true"]').getAttribute('data-v')) === '1');
  await checkin(page, [2, 2, 0], false);
  const sum = await page.locator('#scrim').textContent();
  // since 0.15.0 each area's level is drawn as pips; the level's name is the picture's label
  const pips = await page.evaluate(() => [...document.querySelectorAll('#scrim ul.rows li')].map(li => { const p = li.querySelector('.lvp'); return li.querySelector('span:not(.qfig)').textContent + ':' + p.getAttribute('aria-label') + ':' + p.querySelectorAll('i.on').length + ':' + (li.querySelector('.qfig svg') ? 'shown' : 'no picture'); }).join(' | ') + ' | ' + document.querySelector('#scrim .ci-jump').innerText.replace(/\n+/g, ':'));
  check('the summary shows a level for each area', /Here’s where you are right now/.test(sum) && /Test it/.test(sum) && pips === 'Push:Advanced:4:shown | Legs:Intermediate:3:shown | Core:Intermediate:3:shown | Cardio:Intermediate:3:shown | Jumping:Fine', pips);
  await shot(page, 'L02-checkin-summary');
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 40); await page.locator('#scrim [data-a="later"]').click(); await run(page, 80);
  let s = await ls(page);
  check('answers become levels, the dial start and the jumping choice', s.placed && s.based && s.lv.push === 3 && s.lv.legs === 2 && s.lv.core === 2 && s.lv.cardio === 2 && s.soft === false && Math.abs(s.intensity - 1.1) < 1e-9, s.lv);
  check('Today shows the level chip', (await page.locator('#lvChip').textContent()) === 'Intermediate' && !(await page.locator('#lvChip').evaluate(e => e.classList.contains('unset'))) && await val(page, 'intensity') === '6 of 11');
  const m = await moves(page);
  check('rung 1 is the same workout with harder moves', m.join('|') === 'High knees|Jump squat|Close-grip push-up|Single-leg glute bridge|Forearm plank', m);
  await shot(page, 'L03-today-leveled');
  // the levels sheet
  await page.locator('#lvChip').click(); await run(page, 150);
  check('the chip opens Your level, one row per area', await kind(page) === 'levels' && await page.locator('#scrim .lvrow').count() === 4 && /Such as close-grip push-up/.test(await page.locator('#scrim .lvrow[data-area="push"]').textContent()) && await page.locator('#scrim .lvrow[data-area="push"] [data-d="1"]').isDisabled());
  await shot(page, 'L04-levels-sheet');
  await page.locator('#scrim .lvrow[data-area="legs"] [data-d="1"]').click(); await run(page, 60);
  await page.locator('#scrim .lvrow[data-area="core"] [data-d="1"]').click(); await run(page, 60);
  s = await ls(page);
  check('plus steps an area up, and the chip follows', s.lv.legs === 3 && s.lv.core === 3 && /Advanced/.test(await page.locator('#scrim .lvrow[data-area="legs"]').textContent()) && (await page.locator('#lvChip').textContent()) === 'Advanced', s.lv);
  await page.locator('#scrim [data-a="soft"]').click(); await run(page, 60);
  check('low impact switches on', (await ls(page)).soft === true && (await page.locator('#scrim [data-a="soft"] .sw.on').getAttribute('aria-label')) === 'On');
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 450);
  const m2 = await moves(page);
  check('low impact takes the jumps out', m2.join('|') === 'High-knee march|Squat|Close-grip push-up|Single-leg glute bridge|Hollow hold', m2);
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 60);
  check('You lists the level', /Your level\s*Advanced/.test(await page.locator('#you [data-a="levels"]').textContent()));
  await page.locator('#you [data-a="levels"]').click(); await run(page, 150);
  await page.locator('#scrim [data-a="again"]').click(); await run(page, 150);
  check('the questions can be answered again, with Cancel', await kind(page) === 'placement' && /Cancel/.test(await page.locator('#scrim [data-a="skip"]').textContent()));
  await checkin(page, [0, 0, 0, 0, 0]);
  s = await ls(page);
  check('a second pass changes the levels, not the intensity dial', s.lv.push === 0 && s.lv.legs === 0 && s.lv.core === 0 && s.lv.cardio === 0 && s.soft === false && Math.abs(s.intensity - 1.1) < 1e-9 && s.based, [s.lv, s.intensity]);
  await ctx.close();
}

}
// ---------- skipping, and a save from before levels ----------
{
  const a = await open(URL);
  await a.page.locator('#scrim [data-a="skip"]').click(); await run(a.page, 80);
  let s = await ls(a.page);
  check('skipping the questions starts at level 0 and asks later', s.placed && !s.based && s.lv.push === 0 && (await a.page.locator('#lvChip').textContent()) === 'Set your level' && await a.page.locator('#lvChip.unset').count() === 1 && (await a.page.locator('#tSum').textContent()) === '5 moves, about 3 min');
  await shot(a.page, 'L05-today-set-level');
  await a.page.locator('#lvChip').click(); await run(a.page, 150);
  check('the chip opens the questions until they are answered', await kind(a.page) === 'placement' && /Question 1 of 5/.test(await a.page.locator('#scrim').textContent()));
  await a.ctx.close();
  const b = await open(URL, { state: { v: 1, placed: true, intensity: 1.3, rung: 6, xp: 400, streak: 2, sessions: 6, lastDone: '2026-12-06', seenPlans: true, seenDials: true } });
  s = await b.page.evaluate(() => window.RungCore.normalize(JSON.parse(localStorage.getItem('rung.progress.v1'))));
  check('a save from before levels keeps its rung and dial, at level 0, with the chip asking', s.rung === 6 && s.lv.push === 0 && !s.based && (await b.page.locator('#lvChip').textContent()) === 'Set your level' && await val(b.page, 'intensity') === '8 of 11');
  await b.ctx.close();
}

// ---------- the top of the dial points to the level; "too easy" there steps the moves up ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { intensity: 1.6, lv: { push: 1, legs: 1, core: 1, cardio: 0 } }) });
  check('top of the dial: the note offers the level', /Top of the dial/.test(await page.locator('#tNote').textContent()) && await page.locator('#lvOpen').count() === 1);
  await page.locator('#lvOpen').click(); await run(page, 150);
  check('and its link opens Your level', await kind(page) === 'levels');
  await page.keyboard.press('Escape'); await run(page, 450);
  await page.locator('#todayBtn').click(); await run(page, 200);
  const end = await playThrough(page);
  await step(page, 'feel', -1, 2); await run(page, 40);
  const fn = await page.locator('#feelNote').textContent();
  check('too easy at the top: the note says the moves step up', end === 'feelsave' && await val(page, 'feel') === 'Too easy' && /outgrown these moves/.test(fn) && /Push, legs and core step up a level/.test(fn) && /back to 6\./.test(fn), fn);
  await shot(page, 'L06-feel-step-up');
  await page.locator('#session [data-a="feelsave"]').click(); await run(page, 900);
  const s = await ls(page);
  check('saved: every area up one level, dial back to level 6', s.lv.push === 2 && s.lv.legs === 2 && s.lv.core === 2 && s.lv.cardio === 0 && Math.abs(s.intensity - 1.1) < 1e-9 && s.rung === 1, [s.lv, s.intensity]);
  check('the reward names the level-up', /Level up: push moves are now Intermediate, legs moves are now Intermediate, core moves are now Intermediate/.test(await page.locator('#sBody').textContent()), (await page.locator('#sBody').textContent()).slice(-160));
  await shot(page, 'L07-reward-level-up');
  await ctx.close();
}

// ---------- a check raises the level it measures ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { rung: 4, based: false }) });   // rung 5: the knee push-up check
  await page.locator('#nav [data-tab="stats"]').click(); await run(page, 80);
  check('level 0: Stats offers the knee push-up test', await page.locator('#stats [data-test="kneepush"]').count() === 1);
  await page.locator('#stats [data-test="kneepush"]').click(); await run(page, 200);
  // warm-up, then the count: add 5 three times and save
  for (let g = 0; g < 30; g++) {
    if (await page.locator('#session [data-a="savecount"]').count()) break;
    if (await page.locator('#session [data-a="start"]').count()) { const n = parseInt(await page.locator('#doseN').textContent(), 10) || 30; await page.locator('#session [data-a="start"]').click(); await run(page, 3200 + n * 1000 + 400); }
    else if (await page.locator('#session [data-a="skiprest"]').count()) await page.locator('#session [data-a="skiprest"]').click();
    else if (await page.locator('#session [data-a="counted"]').count()) await page.locator('#session [data-a="counted"]').click();
    await run(page, 80);
  }
  const name = await page.locator('#session .s-name').textContent();
  await page.locator('#session [data-a="plus5"]').click(); await page.locator('#session [data-a="plus5"]').click(); await page.locator('#session [data-a="plus5"]').click(); await run(page, 40);
  await page.locator('#session [data-a="savecount"]').click(); await run(page, 900);
  const s = await ls(page), body = await page.locator('#sBody').textContent();
  check('15 knee push-ups: push moves go up to Beginner', s.pb.kneepush === 15 && s.lv.push === 1 && /Level up: push moves are now Beginner/.test(body), [name, s.pb, s.lv, body.slice(-120)]);
  await ctx.close();
  const b = await open(URL, { state: Object.assign({}, base, { rung: 4, lv: { push: 2, legs: 0, core: 0, cardio: 0 } }) });
  await b.page.locator('#mixBtn').click(); await run(b.page, 150);
  check('from Beginner up, rung 5 checks full push-ups', /Push-up/.test((await b.page.locator('#tList li span').allTextContents()).join('|')), await b.page.locator('#tList li span').allTextContents());
  await b.ctx.close();
}

// ---------- titles and goals follow the level ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { rung: 5, lv: { push: 2, legs: 3, core: 1, cardio: 0 } }) });
  check('rung 6 is titled for the level', (await page.locator('#todayTitle').textContent()) === 'Push day' && (await page.locator('#todaySec').textContent()) === 'Ground floor', [await page.locator('#todayTitle').textContent(), await page.locator('#todaySec').textContent()]);
  await page.locator('#nav [data-tab="ladder"]').click(); await run(page, 200);
  const goals = await page.locator('#ladder .landing span').allTextContents();
  check('each floor says what waits at its top, not a fitness target', goals.join('|') === 'At the top: the Ember outfit|At the top: Pink', goals);
  await shot(page, 'L08-ladder-leveled');
  await ctx.close();
}
check('no page errors', errors.length === 0, errors);
finish();
await browser.close();
