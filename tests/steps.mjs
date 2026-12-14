import { APP_URL } from './where.mjs';
// 0.24.0: step-ups. The top of a move's range sends the person to the next step of its ladder; three slow steps sit above the old ceiling.
import { browser, open, run, still, playThrough, ls, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong' };
try {
  { const { ctx, page } = await open(URL, { kept: true, state: Object.assign({}, base, { lv: L(3) }) });
    const r = await page.evaluate(() => { const C = window.SmoloCore, L = n => ({ push: n, legs: n, core: n, cardio: n }), mk = o => C.normalize(Object.assign({ v: 2, capped: true, mode: 'custom', placed: true, based: true, pebbles: 8, goal: 'strong', lv: L(3), allout: true }, o)), ids = st => C.buildPlan(st, 9, 20794).steps.map(s => s.id), out = {};
      out.ladder = Object.keys(C.STEP_UP).every(k => C.MOVES[k] && C.MOVES[C.STEP_UP[k]] && C.FIGS[C.MOVES[C.STEP_UP[k]].fig]) && Object.keys(C.STEP_UP).length;
      out.slow = ['declineslow', 'pikeslow', 'bulgslow'].map(id => [C.MOVES[id].name, C.FIGS[id].ms > C.FIGS[{ declineslow: 'decline', pikeslow: 'pike', bulgslow: 'bulgarian' }[id]].ms, C.FIGS[id].kf.length, /three seconds/.test(C.MOVES[id].cue)].join());
      out.plain = ids(mk({})); out.up = ids(mk({ up: { decline: 'declineslow' } })); out.beg = ids(mk({ lv: L(1), up: { pushup: 'closepush', decline: 'declineslow' } })); out.begPlain = ids(mk({ lv: L(1) }));
      out.chain = ids(mk({ lv: L(2), up: { closepush: 'decline', decline: 'declineslow' } })); out.l2 = ids(mk({ lv: L(2) }));
      const st = mk({ up: { decline: 'declineslow' } }), p = C.buildPlan(st, 9, 20794), sl = p.steps.filter(s => s.id === 'declineslow'); out.sets = { n: sl.length, eff: sl.every(s => s.eff), max: sl.filter(s => s.max).length, amt: sl[0] && sl[0].amt, mins: p.mins, plain: C.buildPlan(mk({}), 9, 20794).mins };
      out.work = [C.workOf('declineslow', mk({})), C.workOf('declineslow', mk({ lv: L(2) })), C.workOf('declineslow', mk({ pb: { pushup: 40 } })), C.effortOn('bulgslow', mk({})), C.effortOn('bulgslow', mk({ lv: L(1) }))];
      const n = C.normalize({ v: 2, up: { decline: 'declineslow', pushup: 'pike', nonsense: 'x', bulgarian: 'bulgslow' } }); out.norm = Object.keys(n.up).sort().join(); out.fresh = JSON.stringify(C.fresh().up);
      return out; });
    check('every step of every ladder is a real move with a figure (' + r.ladder + ' steps)', r.ladder === 13, r.ladder);
    check('the three steps above the old ceiling are their base move at a slower pace, with "three seconds" in the cue', r.slow.join(' | ') === 'Slow decline push-up,true,' + r.slow[0].split(',')[2] + ',true | Slow pike push-up,true,' + r.slow[1].split(',')[2] + ',true | Slow Bulgarian split squat,true,' + r.slow[2].split(',')[2] + ',true', r.slow);
    check('an Advanced person stepped up from feet-up push-ups gets the slow ones in their place', r.plain.includes('decline') && !r.plain.includes('declineslow') && r.up.includes('declineslow') && !r.up.includes('decline') && r.up.length === r.plain.length, { plain: r.plain, up: r.up });
    check('a step-up holds only from Intermediate up: at Beginner the written move stands', r.beg.join() === r.begPlain.join(), { beg: r.beg, plain: r.begPlain });
    check('a session never climbs more than two steps past the written move', r.l2.includes('closepush') && r.chain.includes('declineslow') && !r.chain.includes('closepush') && !r.chain.includes('decline'), { l2: r.l2, chain: r.chain });
    check('the new step is worked like any other: sets from the person’s own amount, the last one a max set, the minutes still fit', r.sets.n >= 2 && r.sets.eff && r.sets.max === 1 && r.sets.amt >= 3 && r.sets.amt <= 12 && Math.abs(r.sets.mins - r.sets.plain) <= 1, r.sets);
    check('its starting amount comes from the level (9 Advanced, 4 Intermediate) or from a tested push-up best (40 gives 14)', r.work.slice(0, 3).join() === '9,4,14' && r.work[3] === true && r.work[4] === false, r.work);
    check('a save keeps only real steps, and a new person has none', r.norm === 'bulgarian,decline' && r.fresh === '{}', [r.norm, r.fresh]);
    await ctx.close(); }
  // ---------- through a workout: 19 working reps, a long max set, and the move steps up ----------
  { const { ctx, page } = await open(URL, { kept: true, program: true, dials: false, state: Object.assign({}, base, { lv: L(3), work: { decline: 19, pike: 10, ysup: 14, hollow: 40 } }) });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    let r = 'stuck'; /* counting yourself: a max set ends with "How many?", answered here with 25 */
    for (let g = 0; g < 400; g++) { const a = await page.evaluate(() => document.getElementById('session').hidden ? null : [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a)); if (a === null) { r = 'closed'; break; } const tapA = n => page.locator('#session [data-a="' + n + '"]').click();
      if (a.includes('feelsave')) { r = 'feelsave'; break; } if (a.includes('start')) { await tapA('start'); await run(page, 3400); } else if (a.includes('stophold')) { await run(page, 8000); await tapA('stophold'); } else if (a.includes('done')) { await run(page, 3000); await tapA('done'); } else if (a.includes('counted')) await tapA('counted'); else if (a.includes('savecount')) { for (let k = 0; k < 5; k++) await tapA('plus5'); await tapA('savecount'); } else if (a.includes('skiprest')) await tapA('skiprest'); else await run(page, 1500); await run(page, 60); }
    if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 2600); await still(page, 600); }
    const acts = await page.evaluate(() => [...document.querySelectorAll('#session [data-a]')].map(b => b.dataset.a).join());
    const st = await ls(page), rew = await page.evaluate(() => ({ next: [...document.querySelectorAll('#session .rnext')].map(p => p.textContent), chips: (document.getElementById('rMax') || { innerText: '' }).innerText.replace(/\n+/g, ' ') }));
    check('a max set far past 19 feet-up push-ups takes the working amount to the top, and the move steps up', r === 'feelsave' && st.work.decline === 20 && st.up.decline === 'declineslow' && st.top.decline >= 21, { r, acts, work: st.work, up: st.up, top: st.top });
    check('the reward says so in one line: "Next step: Slow decline push-up"', rew.next.includes('Next step: Slow decline push-up') && /Decline push-up/.test(rew.chips), rew);
    await page.locator('#session [data-a="close"]').click(); await run(page, 800);
    const nextIds = await page.evaluate(() => { const C = window.SmoloCore, S = C.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1'))); return C.buildPlan(S, 9, 20795).steps.map(s => s.id); });
    check('the same rung built again uses the slow step', nextIds.includes('declineslow') && !nextIds.includes('decline'), nextIds);
    await ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the step-up suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
