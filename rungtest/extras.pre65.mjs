// The move card in "See the moves", and the longer Body part dial.
import { browser, open, check, finish, run, ls, shot as rawShot, still, errors } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const base = { v: 2, placed: true, based: true, intensity: 1, rung: 0, xp: 0, streak: 0, sessions: 0, seenPlans: true, seenDials: true, lv: { push: 2, legs: 2, core: 2, cardio: 2 } };
{
  const { page, ctx } = await open(URL, { state: base });
  await page.locator('#mixBtn').click(); await run(page, 150);
  const names = await page.locator('#tList li span').allTextContents();
  check('every move in the list is a button', await page.locator('#tList .mvbtn').count() === names.length && names.length === 5, names);
  await page.locator('#tList .mvbtn').nth(1).click(); await run(page, 100);
  const card = await page.evaluate(() => ({ list: document.getElementById('mList').hidden, card: !document.getElementById('mCard').hidden, name: document.querySelector('#mCard .h1').textContent, amt: document.querySelector('#mCard .eyebrow').textContent, cue: document.querySelector('#mCard .cue').textContent.length, fig: !!document.querySelector('#mStage svg.fig'), lines: document.querySelectorAll('#mStage svg.fig .live *').length }));
  check('a tap opens the move’s card: figure, amount, how to do it', card.list && card.card && card.name === names[1] && /reps/.test(card.amt) && card.cue > 40 && card.fig && card.lines >= 10, card);
  const a = await page.locator('#mStage svg .live').innerHTML(); await run(page, 700); await page.waitForTimeout(120); const b2 = await page.locator('#mStage svg .live').innerHTML();
  check('the figure on the card is moving', a !== b2);
  await shot(page, 'X01-move-card');
  await page.locator('#mCard [data-a="list"]').click(); await run(page, 60);
  check('Back returns to the list', !(await page.locator('#mList').isHidden()) && await page.locator('#mCard').isHidden() && await page.locator('#tStart').isVisible());
  await page.locator('#tList .mvbtn').first().click(); await run(page, 60);
  await page.keyboard.press('Escape'); await run(page, 450);
  check('closing the sheet from a card leaves nothing behind', await page.locator('#scrim').isHidden() && await page.locator('.scrim.out').count() === 0);
  await page.locator('#mixBtn').click(); await run(page, 150);
  check('and the list is back the next time', !(await page.locator('#mList').isHidden()) && await page.locator('#tList .mvbtn').count() === 5);
  await page.locator('#tStart').click(); await run(page, 200);
  check('Start still works from the list', !(await page.locator('#session').isHidden()));
  await ctx.close();
}
{
  const { page, ctx } = await open(URL, { state: base });
  await page.locator('.tile[data-open="focus"]').click(); await run(page, 150);
  const chips = await page.locator('#scrim .optchip').allTextContents();
  check('the Body part dial has fourteen stops, with legs three ways and push and pull', chips.join('|') === 'Coach’s pick|Full body|Upper body|All legs|Front legs|Back legs|Core|Back|Chest|Shoulders|Arms|Abs|Push|Pull', chips);
  const fits = await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'), d = s.querySelector('[data-a="x"]').getBoundingClientRect(); return { scroll: s.scrollHeight - s.clientHeight, top: s.getBoundingClientRect().top, done: d.bottom <= innerHeight }; });
  console.log('body part sheet:', JSON.stringify(fits));
  await shot(page, 'X02-body-parts');
  const out = [];
  for (const [i, want] of [[8, 'chest'], [9, 'shoulders'], [10, 'arms'], [5, 'glutes'], [4, 'quads'], [12, 'push'], [13, 'pull'], [11, 'abs']]) {
    await page.locator('.tap[data-for="focus"][data-set="' + i + '"]').click(); await run(page, 60);
    const s = await ls(page); out.push(s.tune.focus === want ? 'ok' : s.tune.focus);
  }
  check('each new part can be picked', out.join() === 'ok,ok,ok,ok,ok,ok,ok,ok', out);
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 450);
  check('Today shows it, and the plan is a mix for that part', (await page.locator('.tile[data-open="focus"] .tile-v').textContent()) === 'Abs' && /Your own mix/.test(await page.locator('#tNote').textContent()));
  await page.locator('#mixBtn').click(); await run(page, 150);
  const abs = await page.locator('#tList li span').allTextContents();
  check('an abs mix is made of core moves', abs.length >= 3 && abs.every(n => /plank|leg raise|Dead bug|Bird dog|climbers|Hollow|High|Jump|Burpee|march|taps/i.test(n)), abs);
  await page.keyboard.press('Escape'); await run(page, 450);
  const parts = await page.evaluate(() => { const C = window.RungCore, r = {}; for (const f of ['chest', 'shoulders', 'arms', 'glutes', 'abs']) for (const g of ['none', 'db']) { const st = Object.assign(C.fresh(), { placed: true, rung: 8 }); st.tune = { mins: 10, focus: f, gear: g, style: 'strength', seed: 0 }; r[f + '/' + g] = [...new Set(C.buildPlan(st, 9, true).steps.map(x => x.mv.name))].join(', '); } return r; });
  for (const k in parts) console.log(k.padEnd(14), parts[k]);
  await ctx.close();
}
check('no page errors', errors.length === 0, errors);
finish();
await browser.close();
