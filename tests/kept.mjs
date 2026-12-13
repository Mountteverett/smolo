import { APP_URL } from './where.mjs';
// 0.23.0: the kept-plan streak. The rules first (asked of the app's own functions), then the screens.
import { browser, open, run, still, playThrough, ls, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', lv: L(1) };
try {
  // ---------- rules ----------
  { const { ctx, page } = await open(URL, { kept: true, state: base });
    const r = await page.evaluate(() => { const C = window.SmoloCore, mk = o => C.normalize(Object.assign({ v: 2, placed: true, streak: 3, best: 3, saves: 2, lastDone: '2026-12-07', did: { '2026-12-07': 1 }, goal: 'strong' }, o)), out = {};
      out.plan = [C.planDays(mk({})), C.planDays(mk({ goal: 'habit' })), C.planDays(mk({ days: 5 })), C.planDays(mk({ goal: null })), C.planDays(mk({ days: 9 }))];
      let s = mk({ days: 3 }), e = C.settle(s, '2026-12-10'); out.rest = { e, streak: s.streak, saves: s.saves, rest: s.rest.length, last: s.lastDone };
      s = mk({ days: 6 }); e = C.settle(s, '2026-12-10'); out.save = { e, streak: s.streak, saves: s.saves, rest: s.rest.length };
      s = mk({ days: 7, saves: 1 }); e = C.settle(s, '2026-12-10'); out.lost = { e, streak: s.streak, saves: s.saves, was: s.lost && s.lost.was, rest: s.rest.length };
      s = mk({ days: 5, lastDone: '2026-12-11' }); e = C.settle(s, '2026-12-16'); out.weeks = { e, streak: s.streak, saves: s.saves };
      s = mk({ days: 7, saves: 0, lastDone: '2026-12-07' }); C.pauseStreak(s, '2026-12-08', 7); e = C.settle(s, '2026-12-15'); out.pause = { e, streak: s.streak, lost: !!s.lost, last: s.lastDone };
      s = mk({ days: 7, saves: 0, lastDone: '2026-12-07' }); C.pauseStreak(s, '2026-12-08', 3); e = C.settle(s, '2026-12-13'); out.pauseOver = { type: e && e.type, streak: s.streak };
      s = mk({ days: 7, saves: 0, streak: 9, best: 9 }); C.settle(s, '2026-12-10'); const can0 = C.canRepair(s, '2026-12-10'), can1 = C.canRepair(s, '2026-12-11'), can2 = C.canRepair(s, '2026-12-12'); const o5 = C.complete(s, '2026-12-11', 5); out.back = { can0, can1, can2, back: o5.back, streak: s.streak, lost: s.lost, best: s.best };
      s = mk({ days: 7, saves: 0, streak: 9, best: 9 }); C.settle(s, '2026-12-10'); const o3 = C.complete(s, '2026-12-10', 3); out.short = { back: o3.back, streak: s.streak, still: !!s.lost };
      s = mk({ days: 3, saves: 2, streak: 0, lastDone: null, did: {} }); const w = ['2026-12-07', '2026-12-09', '2026-12-11', '2026-12-12'].map(d => { C.settle(s, d); return C.complete(s, d, 5).earnedSave; }); out.perfect = { w, saves: s.saves, streak: s.streak };
      s = mk({ days: 3, saves: 3, streak: 0, lastDone: null, did: {} }); ['2026-12-07', '2026-12-08', '2026-12-09'].forEach(d => C.complete(s, d, 5)); out.max = s.saves;
      s = mk({}); const oc = C.complete(s, '2026-12-08', 10), od = C.complete(s, '2026-12-08', 10); out.twice = { a: oc.streakUp, b: od.streakUp, streak: s.streak, day: s.did['2026-12-08'], sessions: s.sessions, xp: 'xp' in oc || 'xp' in s };
      s = mk({}); C.pauseStreak(s, '2026-12-08', 7); C.complete(s, '2026-12-09', 5); out.ends = s.pause;
      const old = C.normalize({ v: 2, placed: true, streak: 4, saves: 1, lastDone: '2026-12-06', goal: 'habit' }); out.old = { days: old.days, rest: old.rest, pause: old.pause, saves: old.saves, plan: C.planDays(old) }; out.fresh = C.fresh().saves;
      return out; });
    check('the plan is so many workout days a week: 4 for stronger or in shape, 3 for feel better or habit, or the number chosen (2 to 7)', r.plan.join() === '4,3,5,3,4', r.plan);
    check('rest days inside the plan keep the streak and add to it: Monday done, back on Thursday, 3 becomes 5 with no save used', r.rest.e && r.rest.e.type === 'rested' && r.rest.e.rested === 2 && r.rest.streak === 5 && r.rest.saves === 2 && r.rest.rest === 2 && r.rest.last === '2026-12-09', r.rest);
    check('past the week’s rest days a streak save covers the day: 6 days a week, two days off, one rest and one save', r.save.e && r.save.e.type === 'saved' && r.save.e.used === 1 && r.save.e.rested === 1 && r.save.streak === 4 && r.save.saves === 1, r.save);
    check('a streak that cannot be held ends without spending the saves it had', r.lost.e && r.lost.e.type === 'lost' && r.lost.streak === 0 && r.lost.saves === 1 && r.lost.was === 3 && r.lost.rest === 0, r.lost);
    check('the rest days are counted by the week, Monday to Sunday: two at the end of one week and two at the start of the next are all kept', r.weeks.e && r.weeks.e.rested === 4 && r.weeks.streak === 7 && r.weeks.saves === 2, r.weeks);
    check('a paused streak neither grows nor breaks: seven days away on a seven-day plan and it is still 3', r.pause.e === null && r.pause.streak === 3 && !r.pause.lost && r.pause.last === '2026-12-14', r.pause);
    check('once the pause is over, missed days count again', r.pauseOver.type === 'lost' && r.pauseOver.streak === 0, r.pauseOver);
    check('the comeback: a 9-day streak that ended comes back whole after a 5-minute workout that day or the next, and not after that', r.back.can0 && r.back.can1 && !r.back.can2 && r.back.back === 9 && r.back.streak === 10 && r.back.lost === null && r.back.best === 10, r.back);
    check('a workout under 5 minutes does not bring it back', r.short.back === 0 && r.short.streak === 1 && r.short.still, r.short);
    check('a perfect week earns a streak save on the day the last planned workout is done, once', r.perfect.w.join() === 'false,false,true,false' && r.perfect.saves === 3 && r.max === 3, [r.perfect, r.max]);
    check('two workouts in one day: both are counted, the streak grows once, and nothing is paid in XP', r.twice.a === true && r.twice.b === false && r.twice.streak === 4 && r.twice.day === 2 && r.twice.sessions === 2 && r.twice.xp === false, r.twice);
    check('a workout ends a pause; a save from before this version opens with its saves and the goal’s plan; a new person starts with two saves', r.ends === null && r.old.days === 0 && r.old.rest.length === 0 && r.old.pause === null && r.old.saves === 1 && r.old.plan === 3 && r.fresh === 2, [r.ends, r.old, r.fresh]);
    await ctx.close(); }

  // ---------- screens: rest days kept, the plan, a pause ----------
  { const { ctx, page } = await open(URL, { kept: true, program: true, dials: false, time: '2026-12-10T19:05:00', state: Object.assign({}, base, { streak: 3, best: 3, saves: 2, lastDone: '2026-12-07', did: { '2026-12-07': 1 } }) });
    await run(page, 400); const st = await ls(page);
    const top = await page.evaluate(() => ({ n: document.getElementById('streakN').textContent, risk: document.getElementById('chipStreak').classList.contains('risk') }));
    check('back on Thursday after two rest days: the streak reads 5 and is not marked at risk', st.streak === 5 && st.rest.length === 2 && top.n === '5' && top.risk === false, { streak: st.streak, top });
    await page.locator('#chipStreak').click(); await run(page, 900); await still(page, 500);
    const sw = await page.evaluate(() => { const q = s => document.querySelector('#scrim ' + s); return { line: q('.sw-line').textContent, pips: [...document.querySelectorAll('#scrim .sw-week span')].map(d => d.querySelector('.wk-rest') ? 'rest' : (d.querySelector('.pb').getAttribute('class').replace('pb pb-', ''))).join(' '), days: q('#swDays').textContent, facts: q('.sw-facts').textContent, pause: !!q('[data-a="pause"]'), text: q('.sw').innerText }; });
    check('the streak sheet says rest is allowed and shows the week as seven pebbles: Monday’s dropped, two rest days kept, today due', /Work out today to make it 6\. Or rest: 1 rest day left this week\./.test(sw.line) && sw.pips === 'stone rest rest due none none none' && !/goes out|hours left/.test(sw.text), sw);
    check('the plan is in view: 4 workout days a week for this goal, and two saves', sw.days === '4' && /2 streak saves/.test(sw.facts) && sw.pause, sw);
    await page.locator('#scrim .sw-plan [data-d="1"]').click(); await run(page, 100); await page.locator('#scrim .sw-plan [data-d="1"]').click(); await run(page, 100);
    const after = await page.evaluate(() => ({ days: document.getElementById('swDays').textContent, line: document.querySelector('#scrim .sw-line').textContent, open: !document.getElementById('scrim').hidden })); const st2 = await ls(page);
    check('the stepper changes the plan in place: 6 days a week leaves no rest day this week, and the sheet stays open', after.days === '6' && st2.days === 6 && /No rest days left this week/.test(after.line) && after.open, after);
    for (let k = 0; k < 6; k++) { await page.locator('#scrim .sw-plan [data-d="-1"]').click(); await run(page, 60); }
    check('the plan stops at 2 days a week', (await ls(page)).days === 2 && (await page.locator('#swDays').textContent()) === '2');
    await page.locator('#scrim [data-a="pause"]').click(); await run(page, 700); await still(page, 400);
    const ps = await page.evaluate(() => ({ h: document.querySelector('#scrim .h1').textContent, opts: [...document.querySelectorAll('#scrim [data-p]')].map(b => b.textContent).join() }));
    await page.locator('#scrim [data-p="7"]').click(); await run(page, 700); const st3 = await ls(page), toast = await page.locator('#toast').textContent();
    check('a pause for 3, 7, 14 or 30 days: seven days from Thursday runs to Dec 16', ps.h === 'Pause your streak' && ps.opts === '3 days,7 days,14 days,30 days' && st3.pause && st3.pause.until - st3.pause.from === 6 && /paused until Dec 16/.test(toast), { ps, pause: st3.pause, toast });
    await page.locator('#chipStreak').click(); await run(page, 900); await still(page, 400);
    const pl = await page.evaluate(() => ({ line: document.querySelector('#scrim .sw-line').textContent, resume: !!document.querySelector('#scrim [data-a="resume"]') }));
    await page.locator('#scrim [data-a="resume"]').click(); await run(page, 600);
    check('while paused the sheet says so and offers to resume; resuming clears it (0.25.4: the copy chat’s words, “It won’t grow or break.”)', /Paused until Dec 16\. It won’t grow or break\./.test(pl.line) && pl.resume && (await ls(page)).pause === null, pl);
    await page.locator('#nav [data-tab="you"]').click().catch(() => {}); await run(page, 400);
    const shields = await page.evaluate(() => ({ n: document.querySelectorAll('#you .saves svg').length, on: document.querySelectorAll('#you .saves svg.on').length, label: (document.querySelector('#you .saves') || { getAttribute() { return ''; } }).getAttribute('aria-label') }));
    check('You shows three places for streak saves, two held', shields.n === 3 && shields.on === 2 && /2 of 3/.test(shields.label), shields);
    await ctx.close(); }

  // ---------- the comeback ----------
  { const { ctx, page } = await open(URL, { kept: true, program: true, dials: false, state: Object.assign({}, base, { days: 7, streak: 6, best: 6, saves: 0, lastDone: '2026-12-04', did: { '2026-12-04': 1 } }) });
    await run(page, 600); await still(page, 500);
    let sh = await page.evaluate(() => document.getElementById('scrim').hidden ? null : { kind: document.getElementById('scrim').dataset.kind, text: document.querySelector('#scrim .sheet').innerText.replace(/\n+/g, ' | ') });
    if (!sh) { await page.locator('#nav [data-tab="you"]').click(); await run(page, 400); await page.locator('#you [data-a="repair"]').click(); await run(page, 700); await still(page, 400); sh = await page.evaluate(() => ({ kind: document.getElementById('scrim').dataset.kind, text: document.querySelector('#scrim .sheet').innerText.replace(/\n+/g, ' | ') })); }
    check('a streak that ended offers the comeback, not a purchase: "Your 6-day streak can come back. Finish 5 min today or tomorrow." and a plain Close (0.31.0: "Start a new streak" is gone)', sh.kind === 'repair' && /Your 6-day streak can come back\./.test(sh.text) && /Finish 5 min today or tomorrow\./.test(sh.text) && !/Never miss twice/.test(sh.text) && /Start the comeback/.test(sh.text) && /Close$/.test(sh.text) && !/Start a new streak/.test(sh.text) && !/Plus|Repair my streak|founding/.test(sh.text), sh);
    await page.locator('#scrim [data-a="fix"]').click(); await run(page, 700);
    const plan = await page.evaluate(() => ({ open: !document.getElementById('session').hidden }));
    const r = await playThrough(page); if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 2600); }
    const st = await ls(page), note = await page.evaluate(() => (document.querySelector('#session .note,#session #rNote,#session .r-note') || document.getElementById('session')).innerText);
    check('the comeback workout is 5 minutes or more, and finishing it brings all 6 days back: the streak is 7', plan.open && r === 'feelsave' && st.streak === 7 && st.lost === null && st.repairs === 1 && /Your 6-day streak is back/.test(note), { r, streak: st.streak, lost: st.lost, note: note.slice(0, 200) });
    await ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the kept-plan suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
