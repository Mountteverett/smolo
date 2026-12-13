import { APP_URL } from './where.mjs';
// 0.25.2: more than one reason can be picked. 0.30.0: three reasons, no line under them, and no length step (Smolo picks the length).
// The owner, Dec 10 17:43: "I should be able to choose more than one goal. There should be a few more goals ... Xp should not be displayed
// here. They don't know what it is. Also, the times should be in a timekeeper shape."
import { browser, open, run, still, ls, check, errors, finish, toQuestions } from './lib6.mjs';
const URL = APP_URL;
const vp = { width: 390, height: 844 };
const placed = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, lv: { push: 1, legs: 1, core: 1, cardio: 1 } };
const tiles = page => page.evaluate(() => [...document.querySelectorAll('#scrim [data-goal]')].map(b => ({ id: b.dataset.goal, on: b.getAttribute('aria-pressed') === 'true', lead: b.dataset.lead === '1', tag: getComputedStyle(b.querySelector('.glead')).display !== 'none' && b.querySelector('.glead').textContent === '1', name: b.querySelector('b').textContent, art: !!b.querySelector('svg'), h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width) })));
const next = page => page.evaluate(() => { const b = document.querySelector('#scrim [data-a="next"]'); return b ? { text: b.textContent, wait: b.classList.contains('wait'), primary: b.classList.contains('primary'), taps: getComputedStyle(b).pointerEvents } : null; });
try {
  // ---------- setup ----------
  for (const h of [844, 667]) {
    const { ctx, page } = await open(URL, { viewport: { width: 390, height: h }, state: { v: 2 } });
    await run(page, 900); await still(page, 300);
    const bar = await page.evaluate(() => ({ kind: document.getElementById('scrim').dataset.kind, grab: getComputedStyle(document.querySelector('#scrim .sheet'), '::before').display }));
    check(h + ': setup shows no grab bar, because it is not pulled away', bar.kind === 'placement' && bar.grab === 'none', bar);
    await toQuestions(page); await run(page, 300); await still(page, 300);   // the reasons are the first of the questions that follow the first workout
    const t0 = await tiles(page), n0 = await next(page), head = await page.evaluate(() => ({ h: document.querySelector('#scrim .ci-pane .h1').textContent, sub: document.querySelector('#scrim .ci-pane .sub').textContent, scroll: (p => p.scrollHeight - p.clientHeight)(document.querySelector('#scrim .ci-pane')) }));
    // 0.30.0 (claude/smolo-setup-and-plan.md section 1): three reasons, the people Smolo is for; no line under any
    check(h + ': three reasons, each with its sign, all on one screen without scrolling', t0.length === 3 && t0.map(t => t.id).join() === 'back,steady,new' && t0.map(t => t.name).join('|') === 'Getting back into it|Getting consistent|Trying something new' && t0.every(t => t.art && t.h >= 44 && t.w >= 150 && !t.on) && head.scroll <= 0, { t0: t0.map(t => [t.id, t.name, t.h]), head });
    check(h + ': the step says only "Pick all that fit", and Next waits for a first pick as a quiet line that takes no tap', head.h === 'What brings you here?' && head.sub === 'Pick all that fit' && n0.wait && !n0.primary && n0.taps === 'none' && n0.text === 'Pick one to go on', { head, n0 });
    await page.locator('#scrim [data-goal="steady"]').click(); await run(page, 100);
    const s1 = await ls(page), t1 = await tiles(page), n1 = await next(page), still1 = await page.evaluate(() => !!document.querySelector('#scrim [data-goal]'));
    check(h + ': a pick stays on the step (more can follow), is marked 1 as the first, and turns Next on', still1 && s1.goals.join() === 'steady' && s1.goal === 'habit' && t1.filter(t => t.on).map(t => t.id).join() === 'steady' && t1.find(t => t.id === 'steady').tag && n1.primary && !n1.wait && n1.text === 'Next', { goals: s1.goals, n1 });
    await page.locator('#scrim [data-goal="new"]').click(); await run(page, 100); await page.locator('#scrim [data-goal="back"]').click(); await run(page, 100);
    const s2 = await ls(page), t2 = await tiles(page);
    check(h + ': more picks are kept in the order picked; the first still leads and sets the kind of workout', s2.goals.join() === 'steady,new,back' && s2.goal === 'habit' && t2.filter(t => t.tag).map(t => t.id).join() === 'steady' && t2.filter(t => t.on).length === 3, { goals: s2.goals, goal: s2.goal });
    await page.locator('#scrim [data-goal="steady"]').click(); await run(page, 100);
    const s3 = await ls(page), t3 = await tiles(page);
    check(h + ': taking the first one back hands the lead to the next pick', s3.goals.join() === 'new,back' && s3.goal === 'lean' && t3.filter(t => t.tag).map(t => t.id).join() === 'new', { goals: s3.goals, goal: s3.goal });
    await page.locator('#scrim [data-a="next"]').click(); await run(page, 700);
    let chips = [];
    for (let k = 0; k < 5; k++) { await page.locator('#scrim .ci-pane [data-v]').first().click(); if (k === 4) chips = await page.evaluate(() => [...document.querySelectorAll('#pgStrip .pg-chip')].map(c => c.textContent).filter(Boolean)); await run(page, 700); }
    await run(page, 4000); await still(page, 300);
    // ---------- no length step: Smolo picks the length and shows the Trail ----------
    const T = await page.evaluate(() => ({ sheet: document.getElementById('scrim').hidden, trail: !document.getElementById('tab-trail').hidden, sub: (document.querySelector('#trailList .trw.now .s') || {}).textContent }));
    check(h + ': the five answers end the questions: no length step, no length chip; the strip has the lead reason and the days', chips.includes('Trying something new') && chips.some(c => /days a week$/.test(c)) && !chips.some(c => /min$/.test(c)), chips);
    check(h + ': then the Trail is open, and the next workout there is 3 min', T.sheet && T.trail && / 3 min$/.test(T.sub || ''), T);
    await ctx.close();
  }
  // ---------- what more than one goal changes today ----------
  { const { ctx, page } = await open(URL, { kept: false, viewport: vp, state: Object.assign({}, placed, { goal: 'strong' }) });
    await run(page, 500);
    const old = await page.evaluate(() => window.SmoloCore.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1'))));   // what the app makes of the stored save
    check('a save from before 0.25.2, with one goal, loads as that one goal', old.goals.join() === 'strong' && old.goal === 'strong', { goals: old.goals, goal: old.goal });
    const days = await page.evaluate(() => { const S = JSON.parse(localStorage.getItem('smolo.progress.v1')), C = window.SmoloCore, f = g => C.planDays ? C.planDays(Object.assign({}, S, { goals: g, goal: null, days: 0 })) : null; return { has: !!C.planDays, strong: f(['strong']), mix: f(['strong', 'stress']), weight: f(['weight']), back: f(['lean', 'back']), set: C.planDays ? C.planDays(Object.assign({}, S, { goals: ['strong', 'stress'], days: 5 })) : null }; });
    check('the usual days a week follow the gentlest reason picked, until the person sets their own', days.has && days.strong === 4 && days.mix === 3 && days.weight === 4 && days.back === 3 && days.set === 5, days);
    await page.locator('#nav [data-tab="you"]').click(); await run(page, 600);
    const row0 = await page.evaluate(() => document.querySelector('#you [data-a="goal"]').innerText.replace(/\s+/g, ' ').trim());
    await page.locator('#you [data-a="goal"]').click(); await run(page, 500); await still(page, 400);
    const y0 = await tiles(page), sh = await page.evaluate(() => ({ h: document.querySelector('#scrim .h1').textContent, sub: document.querySelector('#scrim .sub').textContent, kind: document.getElementById('scrim').dataset.kind }));
    check('on You the goal row opens the same three reasons, and an old reason still held stays there marked 1, so it can be taken back', row0 === 'Your goal Get stronger' && sh.kind === 'goal' && sh.h === 'What brings you here?' && y0.length === 4 && y0.map(t => t.id).join() === 'strong,back,steady,new' && y0.filter(t => t.on).map(t => t.id).join() === 'strong' && y0.find(t => t.id === 'strong').tag && y0.every(t => t.h >= 44), { row0, sh });
    await page.locator('#scrim [data-goal="steady"]').click(); await run(page, 100); await page.locator('#scrim [data-goal="new"]').click(); await run(page, 100);
    const y1 = await ls(page), open1 = await page.evaluate(() => !document.getElementById('scrim').hidden);
    await page.locator('#scrim [data-a="x"]').click(); await run(page, 500);
    const row1 = await page.evaluate(() => document.querySelector('#you [data-a="goal"]').innerText.replace(/\s+/g, ' ').trim());
    check('picking there adds without closing the sheet; Done closes it, and the row counts the rest', open1 && y1.goals.join() === 'strong,steady,new' && y1.goal === 'strong' && row1 === 'Your goals Get stronger +2', { goals: y1.goals, row1 });
    // the partner brings the reasons up in turn, one a workout
    const said = await page.evaluate(() => { const S = JSON.parse(localStorage.getItem('smolo.progress.v1')); return [8, 9, 10, 11].map(n => S.goals[n % S.goals.length]); });
    await page.locator('#tabToday, [data-tab="today"]').first().click(); await run(page, 400);
    await page.locator('#todayBtn').click(); await run(page, 1800); await page.locator('#sActions [data-a="start"]').click(); await run(page, 400);   // 0.30.2: said on the first move, after Go
    const bubble = await page.evaluate(() => { const b = document.querySelector('#session .say, #session .bubble, #sSay'); return b ? b.textContent : ''; });
    check('at the start of a workout the partner names one of the reasons, and they take turns by workout count', said.join() === 'new,strong,steady,new' && /^Here to try something new\.$/.test(bubble), { said, bubble });
    check('no page errors', errors.length === 0, errors.slice(0, 5));
    await ctx.close(); }
} catch (e) { check('the goals suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
