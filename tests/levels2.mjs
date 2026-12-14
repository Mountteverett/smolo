import { APP_URL } from './where.mjs';
// Levels on screen: the check-in, the chip, the levels sheet, level-ups.
import { browser, open, check, finish, run, ls, step, val, shot as rawShot, still, playThrough, errors, toQuestions, noLead } from './lib6.mjs';
noLead();   // 0.30.2: workouts here open on the first move (the start screen is tested in lead.mjs)
const URL = APP_URL;
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const kind = page => page.locator('#scrim').getAttribute('data-kind');
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
const moves = async page => { await page.locator('#mixBtn').click(); await run(page, 150); const r = await page.locator('#tList li span').allTextContents(); await page.keyboard.press('Escape'); await run(page, 400); return r; };

// ---------- skipping the questions, and a save from before levels ----------
{
  const a = await open(URL);
  await toQuestions(a.page); await a.page.locator('#scrim [data-a="skip"]').click(); await run(a.page, 80);
  let s = await ls(a.page);
  check('skipping the questions starts at level 0 and asks later', s.placed && !s.based && s.lv.push === 0 && (await a.page.locator('#lvChip').textContent()) === 'Set your level' && await a.page.locator('#lvChip.unset').count() === 1 && (await a.page.locator('#tSum').textContent()) === '5 moves, about 3 min');
  await shot(a.page, 'L05-today-set-level');
  await a.page.locator('#lvChip').click(); await run(a.page, 150);
  check('the chip opens the questions until they are answered', await kind(a.page) === 'placement' && /Question 1 of 6/.test(await a.page.locator('#scrim').textContent()));
  await a.ctx.close();
  const b = await open(URL, { state: { v: 1, placed: true, intensity: 1.3, pebbles: 6, streak: 2, sessions: 6, lastDone: '2026-12-06', seenDials: true } });
  s = await b.page.evaluate(() => window.SmoloCore.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1'))));
  check('a save from before levels keeps its rung and dial, at level 0, with the chip asking', s.pebbles === 6 && s.lv.push === 0 && !s.based && (await b.page.locator('#lvChip').textContent()) === 'Set your level' && await val(b.page, 'intensity') === '8 of 11');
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
  check('too easy at the top: the dial reads Too easy, and no words sit under it (0.30.0)', end === 'feelsave' && await val(page, 'feel') === 'Too easy' && (await page.locator('#feelNote').count()) === 0);
  await shot(page, 'L06-feel-step-up');
  await page.locator('#session [data-a="feelsave"]').click(); await run(page, 900);
  const s = await ls(page);
  check('saved: every area up one level, dial back to level 6', s.lv.push === 2 && s.lv.legs === 2 && s.lv.core === 2 && s.lv.cardio === 0 && Math.abs(s.intensity - 1.1) < 1e-9 && s.pebbles === 1, [s.lv, s.intensity]);
  check('the reward names the level-up', /Level up: push moves are now Intermediate, legs moves are now Intermediate, core moves are now Intermediate/.test(await page.locator('#sBody').textContent()), (await page.locator('#sBody').textContent()).slice(-160));
  await shot(page, 'L07-reward-level-up');
  await ctx.close();
}

// ---------- a check raises the level it measures ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { pebbles: 4, based: false }) });   // rung 5: the knee push-up check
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
  const b = await open(URL, { state: Object.assign({}, base, { pebbles: 4, capped: true, lv: { push: 2, legs: 0, core: 0, cardio: 0 } }) });   // capped: past the Beginner cap's one-time check (0.30.2)
  await b.page.locator('#mixBtn').click(); await run(b.page, 150);
  check('from Beginner up, rung 5 checks full push-ups', /Push-up/.test((await b.page.locator('#tList li span').allTextContents()).join('|')), await b.page.locator('#tList li span').allTextContents());
  await b.ctx.close();
}

// ---------- titles and goals follow the level ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { pebbles: 5, lv: { push: 2, legs: 3, core: 1, cardio: 0 } }) });
  check('pebble 6 is named for its work, in stack 1', (await page.locator('#todayTitle').textContent()) === 'Push day' && (await page.locator('#todaySec').textContent()) === 'Stack 1', [await page.locator('#todayTitle').textContent(), await page.locator('#todaySec').textContent()]);
  await page.locator('#nav [data-tab="trail"]').click(); await run(page, 200);
  const tt = await page.locator('#trailList').innerText();
  check('the stack names no prize and no fitness target (0.30.0: no unlocks)', (await page.locator('#trailList .tr-gift').count()) === 0 && !/unlock/i.test(tt), tt.slice(0, 200));
  await shot(page, 'L08-ladder-leveled');
  await ctx.close();
}
check('no page errors', errors.length === 0, errors);
finish();
await browser.close();
