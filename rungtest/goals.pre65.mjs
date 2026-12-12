// 0.25.2: more reasons to be here and more than one can be picked; the length step shows six timekeepers and no XP.
// Everett, Dec 10 17:43: "I should be able to choose more than one goal. There should be a few more goals ... Xp should not be displayed
// here. They don't know what it is. Also, the times should be in a timekeeper shape."
import { browser, open, run, still, ls, check, errors, finish } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const vp = { width: 390, height: 844 };
const placed = { v: 2, placed: true, based: true, rung: 8, xp: 400, sessions: 8, seenPlans: true, seenDials: true, char: 'rio', streak: 2, best: 2, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 50 }, lv: { push: 1, legs: 1, core: 1, cardio: 1 } };
const tiles = page => page.evaluate(() => [...document.querySelectorAll('#scrim [data-goal]')].map(b => ({ id: b.dataset.goal, on: b.getAttribute('aria-pressed') === 'true', lead: b.dataset.lead === '1', tag: getComputedStyle(b.querySelector('.glead')).display !== 'none' && b.querySelector('.glead').textContent === '1', name: b.querySelector('b').textContent, art: !!b.querySelector('svg'), h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width) })));
const next = page => page.evaluate(() => { const b = document.querySelector('#scrim [data-a="next"]'); return b ? { text: b.textContent, wait: b.classList.contains('wait'), primary: b.classList.contains('primary'), taps: getComputedStyle(b).pointerEvents } : null; });
try {
  // ---------- setup ----------
  for (const h of [844, 667]) {
    const { ctx, page } = await open(URL, { viewport: { width: 390, height: h }, state: { v: 2 } });
    await run(page, 900); await still(page, 300);
    const bar = await page.evaluate(() => ({ kind: document.getElementById('scrim').dataset.kind, grab: getComputedStyle(document.querySelector('#scrim .sheet'), '::before').display }));
    check(h + ': setup shows no grab bar, because it is not pulled away', bar.kind === 'placement' && bar.grab === 'none', bar);
    await page.locator('#scrim .charcard').first().click(); await run(page, 600); await still(page, 300);
    const t0 = await tiles(page), n0 = await next(page), head = await page.evaluate(() => ({ h: document.querySelector('#scrim .ci-pane .h1').textContent, sub: document.querySelector('#scrim .ci-pane .sub').textContent, scroll: (p => p.scrollHeight - p.clientHeight)(document.querySelector('#scrim .ci-pane')) }));
    check(h + ': eight reasons, each with its sign, all on one screen without scrolling', t0.length === 8 && t0.map(t => t.id).join() === 'strong,lean,feel,habit,weight,stress,health,back' && t0.every(t => t.art && t.h >= 44 && t.w >= 150 && !t.on) && head.scroll <= 0, { t0: t0.map(t => [t.id, t.h]), head });
    check(h + ': the step says how it works, and Next waits for a first pick as a quiet line that takes no tap', head.h === 'What brings you here?' && /Pick all that fit\. Your first pick sets your workouts\./.test(head.sub) && n0.wait && !n0.primary && n0.taps === 'none' && n0.text === 'Pick one to go on', { head, n0 });
    await page.locator('#scrim [data-goal="stress"]').click(); await run(page, 100);
    const s1 = await ls(page), t1 = await tiles(page), n1 = await next(page), still1 = await page.evaluate(() => !!document.querySelector('#scrim [data-goal]'));
    check(h + ': a pick stays on the step (more can follow), is marked 1 as the first, and turns Next on', still1 && s1.goals.join() === 'stress' && s1.goal === 'feel' && t1.filter(t => t.on).map(t => t.id).join() === 'stress' && t1.find(t => t.id === 'stress').tag && n1.primary && !n1.wait && n1.text === 'Next', { goals: s1.goals, goal: s1.goal, n1 });
    await page.locator('#scrim [data-goal="strong"]').click(); await run(page, 100); await page.locator('#scrim [data-goal="back"]').click(); await run(page, 100);
    const s2 = await ls(page), t2 = await tiles(page);
    check(h + ': more picks are kept in the order picked; the first still leads and sets the kind of workout', s2.goals.join() === 'stress,strong,back' && s2.goal === 'feel' && t2.filter(t => t.tag).map(t => t.id).join() === 'stress' && t2.filter(t => t.on).length === 3, { goals: s2.goals, goal: s2.goal });
    await page.locator('#scrim [data-goal="stress"]').click(); await run(page, 100);
    const s3 = await ls(page), t3 = await tiles(page);
    check(h + ': taking the first one back hands the lead to the next pick', s3.goals.join() === 'strong,back' && s3.goal === 'strong' && t3.filter(t => t.tag).map(t => t.id).join() === 'strong', { goals: s3.goals, goal: s3.goal });
    await page.locator('#scrim [data-a="next"]').click(); await run(page, 600);
    for (let k = 0; k < 5; k++) { await page.locator('#scrim .ci-pane [data-v]').first().click(); await run(page, 600); }
    await page.locator('#scrim .ci-pane [data-a="next"]').click(); await run(page, 600); await still(page, 400);
    // ---------- the length step ----------
    const L = await page.evaluate(() => { const pane = document.querySelector('#scrim .ci-pane'), bs = [...pane.querySelectorAll('[data-mins]')];
      return { h: pane.querySelector('.h1').textContent, xp: /xp/i.test(pane.innerText) || bs.some(b => /xp/i.test(b.getAttribute('aria-label') || '')), n: bs.length, scroll: pane.scrollHeight - pane.clientHeight,
        tiles: bs.map(b => { const sv = b.querySelector('svg.qring'), r = sv.getBoundingClientRect(), on = sv.querySelector('.on'); return { m: b.dataset.mins, label: b.getAttribute('aria-label'), crown: !!sv.querySelector('.crown'), num: sv.querySelector('.qtx').textContent, unit: sv.querySelector('.qtu').textContent, f: +on.dataset.f, w: Math.round(r.width), cap: b.querySelectorAll('b').length, numPx: Math.round(parseFloat(getComputedStyle(sv.querySelector('.qtx')).fontSize) * r.width / 48), unitPx: Math.round(parseFloat(getComputedStyle(sv.querySelector('.qtu')).fontSize) * r.width / 48) }; }) }; });
    check(h + ': the length step shows no XP anywhere, in sight or in a label', L.h === 'How long is a usual workout?' && L.xp === false, L.h);
    check(h + ': each length is a timekeeper: a stopwatch with its crown, the minutes inside it, and a sweep that is its share of a 30-minute face', L.n === 6 && L.tiles.every(t => t.crown && t.num === t.m && t.unit === 'min' && t.f === Math.round(t.m / 30 * 100) && t.label === t.m + ' minutes' && t.cap === 0) && L.scroll <= 0, L.tiles);
    check(h + ': the numbers on the stopwatches are large enough to read', L.tiles.every(t => t.w >= 80 && t.numPx >= 28 && t.unitPx >= 9), L.tiles.map(t => [t.m, t.w, t.numPx, t.unitPx]));
    await page.locator('#scrim [data-mins="10"]').click(); await run(page, 600); await still(page, 300);
    const P = await page.evaluate(() => ({ h: document.querySelector('#scrim .ci-pane .h1').textContent, rows: [...document.querySelectorAll('#scrim .pgrows li')].map(l => l.innerText.replace(/\s+/g, ' ').trim()) }));
    check(h + ': a tap on a stopwatch sets the length and moves on; the program names the lead goal and how many more', P.h === 'Your program' && P.rows.includes('Goal Get stronger +1') && P.rows.includes('A usual workout 10 minutes') && (await ls(page)).program.mins === 10, P);
    await ctx.close();
  }
  // ---------- what more than one goal changes today ----------
  { const { ctx, page } = await open(URL, { kept: false, viewport: vp, state: Object.assign({}, placed, { goal: 'strong' }) });
    await run(page, 500);
    const old = await page.evaluate(() => window.RungCore.normalize(JSON.parse(localStorage.getItem('rung.progress.v1'))));   // what the app makes of the stored save
    check('a save from before 0.25.2, with one goal, loads as that one goal', old.goals.join() === 'strong' && old.goal === 'strong', { goals: old.goals, goal: old.goal });
    const days = await page.evaluate(() => { const S = JSON.parse(localStorage.getItem('rung.progress.v1')), C = window.RungCore, f = g => C.planDays ? C.planDays(Object.assign({}, S, { goals: g, goal: null, days: 0 })) : null; return { has: !!C.planDays, strong: f(['strong']), mix: f(['strong', 'stress']), weight: f(['weight']), back: f(['lean', 'back']), set: C.planDays ? C.planDays(Object.assign({}, S, { goals: ['strong', 'stress'], days: 5 })) : null }; });
    check('the usual days a week follow the gentlest reason picked, until the person sets their own', days.has && days.strong === 4 && days.mix === 3 && days.weight === 4 && days.back === 3 && days.set === 5, days);
    await page.locator('#buddy').click(); await run(page, 600);
    const row0 = await page.evaluate(() => document.querySelector('#you [data-a="goal"]').innerText.replace(/\s+/g, ' ').trim());
    await page.locator('#you [data-a="goal"]').click(); await run(page, 500); await still(page, 400);
    const y0 = await tiles(page), sh = await page.evaluate(() => ({ h: document.querySelector('#scrim .h1').textContent, sub: document.querySelector('#scrim .sub').textContent, kind: document.getElementById('scrim').dataset.kind }));
    check('on You the goal row opens the same eight reasons, with the saved one marked 1', row0 === 'Your goal Get stronger' && sh.kind === 'goal' && sh.h === 'What brings you here?' && y0.length === 8 && y0.filter(t => t.on).map(t => t.id).join() === 'strong' && y0.find(t => t.id === 'strong').tag && y0.every(t => t.h >= 44), { row0, sh });
    await page.locator('#scrim [data-goal="health"]').click(); await run(page, 100); await page.locator('#scrim [data-goal="weight"]').click(); await run(page, 100);
    const y1 = await ls(page), open1 = await page.evaluate(() => !document.getElementById('scrim').hidden);
    await page.locator('#scrim [data-a="x"]').click(); await run(page, 500);
    const row1 = await page.evaluate(() => document.querySelector('#you [data-a="goal"]').innerText.replace(/\s+/g, ' ').trim());
    check('picking there adds without closing the sheet; Done closes it, and the row counts the rest', open1 && y1.goals.join() === 'strong,health,weight' && y1.goal === 'strong' && row1 === 'Your goals Get stronger +2', { goals: y1.goals, row1 });
    // the partner brings the reasons up in turn, one a workout
    const said = await page.evaluate(() => { const S = JSON.parse(localStorage.getItem('rung.progress.v1')); return [8, 9, 10, 11].map(n => S.goals[n % S.goals.length]); });
    await page.locator('#tabToday, [data-tab="today"]').first().click(); await run(page, 400);
    await page.locator('#todayBtn').click(); await run(page, 2600);
    const bubble = await page.evaluate(() => { const b = document.querySelector('#session .say, #session .bubble, #sSay'); return b ? b.textContent : ''; });
    check('at the start of a workout the partner names one of the reasons, and they take turns by workout count', said.join() === 'weight,strong,health,weight' && /Here to lose weight\. Let’s go\./.test(bubble), { said, bubble });
    check('no page errors', errors.length === 0, errors.slice(0, 5));
    await ctx.close(); }
} catch (e) { check('the goals suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
