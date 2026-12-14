import { APP_URL } from './where.mjs';
// 0.26.0: the checks build order 1 (version 3) asks for, as far as a script can make them. Old suites are not replaced by this one.
import { browser, open, run, still, check, finish, errors, playThrough } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const mk = (n, extra) => Object.assign({ v: 2, placed: true, based: true, pebbles: n, sessions: n, goal: 'strong', goals: ['strong'], streak: 4, best: 4, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, tapHints: 5, mode: 'program', lv: L(1) }, extra || {});
const ls = page => page.evaluate(() => JSON.parse(localStorage.getItem('smolo.progress.v1')));
const YELLOW = 'rgb(255, 214, 10)';
// every visible element that paints with the accent, except a main button, the pause sheet's go button and today's pebble
const accentOff = page => page.evaluate(Y => {
  const bad = [];
  document.querySelectorAll('body *').forEach(e => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return;
    if (e.closest('[hidden]') || e.closest('.btn.primary') || e.closest('.pz-go') || e.closest('.pb-today')) return;
    { const c = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); if (!c || !(c === e || e.contains(c) || c.contains(e))) return; }
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return;
    const hit = ['backgroundColor', 'color', 'fill', 'stroke', 'borderTopColor', 'boxShadow', 'backgroundImage'].filter(p => (cs[p] || '').indexOf(Y) > -1 && !(p === 'color' && !e.textContent.trim()) && !(p === 'fill' && !(e instanceof SVGElement)) && !(p === 'stroke' && !(e instanceof SVGElement)) && !(p === 'borderTopColor' && parseFloat(cs.borderTopWidth) === 0));
    if (hit.length) bad.push((e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className.baseVal || e.className).trim().split(/\s+/).join('.')) + ':' + hit.join('+'));
  });
  return [...new Set(bad)].slice(0, 12);
}, YELLOW);
// font sizes of visible text other than 13 and 16 px and the screen's largest
const sizes = page => page.evaluate(() => {
  const seen = {};
  document.querySelectorAll('body *').forEach(e => {
    if (e.closest('[hidden]') || e instanceof SVGElement) return;
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0 || (r.width <= 2 && r.height <= 2)) return;
    const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); if (!top || !(top === e || e.contains(top) || top.contains(e))) return;   // covered by a sheet or the workout
    const f = Math.round(parseFloat(cs.fontSize) * 10) / 10; (seen[f] = seen[f] || []).push(e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).trim().split(/\s+/)[0] + '<' + String(e.parentNode.className || e.parentNode.id).trim().split(/\s+/)[0]);
  });
  const all = Object.keys(seen).map(Number).sort((a, b) => a - b), big = all[all.length - 1];
  return all.filter(f => f !== 13 && f !== 16 && f !== 22 && f < 28).map(f => f + ':' + [...new Set(seen[f])].slice(0, 3).join(','));
});
const audit = async (page, name) => { const a = await accentOff(page); check(name + ': yellow only on the main action and today’s pebble', a.length === 0, a); const z = await sizes(page); check(name + ': the brand system\'s sizes only: 13, 16, 22 and the big ones', z.length === 0, z); };

// ---- 1. a new person: the promise, one question, the first move, and nothing else ----
for (const pick of ['fresh', 'again']) {
  const { ctx, page } = await open(URL, { follow: true, viewport: { width: 390, height: 844 } });
  await run(page, 700);
  if (pick === 'fresh') await audit(page, 'Promise');
  const promise = await page.locator('.ci-pane').innerText();
  if (pick === 'fresh') { check('The promise has one button and its one line', (await page.locator('.ci-pane button').count()) === 1 && /3 minutes, then your first pebble drops\./.test(promise) && !/A few questions/.test(promise), promise); }
  await page.locator('.ci-pane [data-a="next"]').click(); await run(page, 450);
  if (pick === 'fresh') { await audit(page, 'The one question'); check('The one question has two answers and no strip', (await page.locator('.ci-pane [data-begin]').count()) === 2 && (await page.locator('#pgStrip').count()) === 0); }
  await page.locator('.ci-pane [data-begin="' + pick + '"]').click(); await run(page, 700);
  const s = await ls(page), lv = pick === 'again' ? 1 : 0;
  check('Starting ' + pick + ': the first workout is ' + (lv ? 'Beginner' : 'Starter') + ', low impact, with the questions still owed', s.placed && s.setup === 2 && s.soft === true && s.based === false && ['push', 'legs', 'core', 'cardio'].every(a => s.lv[a] === lv), { lv: s.lv, soft: s.soft, setup: s.setup });
  check('Starting ' + pick + ': the workout opens straight after the answer', !(await page.evaluate(() => document.getElementById('session').hidden)) && (await page.locator('#session [data-a="start"]').count()) === 1);
  if (pick === 'fresh') {
    // ---- 2. the first pebble, the offer, Skip, and a working program ----
    let r = await playThrough(page); if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 60); }
    await run(page, 2200);
    const body = await page.locator('#sBody').innerText(), act = await page.locator('#sActions').innerText();
    check('The first reward names the pebble and shows no XP', /^1\s+1 pebble dropped/.test(body.trim()) && /7 questions set your next workouts\./.test(body) && !/XP/.test(body + act), body.slice(0, 120));
    check('The rest of the questions are offered with a line and two buttons', /questions/.test(body) && (await page.locator('#sActions button').count()) === 2 && (await page.locator('#sActions [data-a="ask"]').count()) === 1, act);
    await audit(page, 'Reward');
    await page.locator('#rwPile').click(); check('A tap on the pile skips the drop', await page.evaluate(() => document.getElementById('rwPile').classList.contains('skip')));
    await page.locator('#session [data-a="asklater"]').click(); await run(page, 600);
    const s2 = await ls(page);
    check('Skip: setup is closed, the pebble is kept, the level is the first answer', s2.setup === 0 && s2.pebbles === 1 && s2.lv.push === 0 && s2.based === false, { setup: s2.setup, pebbles: s2.pebbles });
    const today = await page.locator('#tab-today').innerText(), top = await page.locator('header').innerText();
    check('Today and the top bar show no XP', !/XP/.test(today + top), (today + top).match(/.{0,30}XP.{0,10}/));
    check('Today offers the next pebble after Skip', /Start another/.test(today) && /Pebble 2/.test(today));
    await page.locator('#todayBtn').click(); await run(page, 600);
    check('A second workout starts without the questions', !(await page.evaluate(() => document.getElementById('session').hidden)) && (await page.locator('#session [data-a="start"]').count()) === 1);
  }
  await ctx.close();
}
// ---- 3. the questions after the first pebble: the strip matches what the program reads ----
{
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: mk(1, { based: false, setup: 2, soft: true, lv: L(0), goals: [], goal: null, program: { mins: 0 } }) });
  await run(page, 600);
  await page.locator('#todayBtn').click(); await run(page, 600);
  let r = await playThrough(page); if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 60); }
  await run(page, 2200); await page.locator('#session [data-a="ask"]').click(); await run(page, 700);
  const chips = () => page.evaluate(() => [...document.querySelectorAll('#pgStrip .pg-chip')].filter(c => c.textContent).map(c => c.textContent));
  check('The strip starts empty', (await chips()).length === 0, await chips());
  await page.locator('[data-goal="steady"]').click(); await run(page, 700);
  await audit(page, 'Question 1 of 7');
  check('The step number stands behind the question, of 7 (0.30.0: no length question; 0.30.2: the limits question)', (await page.locator('.ci-stage .ci-num .bignum').innerText()) === '1' && /of 7/.test(await page.locator('.ci-stage .ci-num').innerText()));
  check('Three answers to what brings you here, no line under any, and only "Pick all that fit" under the title', (await page.locator('.ci-pane [data-goal]').count()) === 3 && (await page.locator('.ci-pane [data-goal] b').allInnerTexts()).join('|') === 'Getting back into it|Getting consistent|Trying something new' && (await page.locator('.ci-pane .ci-top .sub').innerText()) === 'Pick all that fit');
  await page.locator('.ci-pane [data-a="next"]').click(); await run(page, 500);
  let c = [];
  for (let q = 0; q < 6; q++) { await page.locator('.ci-pane [data-v="' + (q === 5 ? 0 : q === 4 ? 1 : 2) + '"]').first().click(); if (q === 5) c = await chips(); await run(page, 900); }   // 0.30.2: no to the limits question
  const s = await ls(page);
  check('Every chip matches a value the program reads (0.30.2: the level under the Beginner cap), and there is no length chip', c.join('|') === ['Getting consistent', '3 days a week', 'Beginner'].join('|') && s.goals[0] === 'steady' && s.lv.push === 1 && s.lvLater.push === 2 && s.soft === false && s.setup === 0, { chips: c, goals: s.goals, lv: s.lv, soft: s.soft, setup: s.setup });
  await run(page, 4800);
  const tour = await page.evaluate(() => { const st = document.querySelector('#trailList .trw.now .here'), a = document.getElementById('smA'), o = document.getElementById('app').getBoundingClientRect(), r = st && st.getBoundingClientRect();
    const y = a && parseFloat((a.style.transform.match(/translateY\(([-\d.]+)px/) || [])[1]), x = a && parseFloat((a.firstChild.style.transform.match(/translateX\(([-\d.]+)px/) || [])[1]);   /* where Smolo is laid out (its animations run on real time) */
    return { at: [Math.round(x), Math.round(y)], st: r && [Math.round(r.left - o.left + r.width / 2), Math.round(r.top - o.top)], lit: document.querySelectorAll('#trailList .trw.lit').length, tab: !document.getElementById('tab-trail').hidden, sheet: document.getElementById('scrim').hidden, on: !!a && !a.hidden }; });
  check('After the last answer Smolo takes the person to the Trail and stops on the next workout\'s Start', tour.tab && tour.sheet && tour.on && !!tour.st && Math.abs(tour.at[0] - tour.st[0]) < 4 && Math.abs(tour.at[1] - tour.st[1]) < 4 && tour.lit === 0, tour);
  await ctx.close();
}
// ---- 4. the pile: the right slots for 0 to 11 ----
{
  const bad = [];
  for (let k = 0; k <= 11; k++) {
    const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 760 }, state: mk(k) });
    await run(page, 400);
    const p = await page.evaluate(() => ({ stones: document.querySelectorAll('#pileHost .pb-stone').length, slots: document.querySelectorAll('#pileHost .pl').length, now: [...document.querySelectorAll('#pileHost .pl')].findIndex(g => g.classList.contains('now')), smolo: document.querySelectorAll('#pileHost .pb-today').length, num: document.getElementById('todayNum').textContent, rows: [...document.querySelectorAll('#pileHost .pl')].map(g => g.getAttribute('transform').match(/ (\d+)\)/)[1]).join(',') }));
    if (!(p.stones === k % 10 && p.slots === 10 && p.now === k % 10 && p.smolo === 1 && p.num === String(k) && p.rows === '51,51,51,51,34,34,34,17,17,0')) bad.push(k + ':' + JSON.stringify(p));
    if (k === 6) await audit(page, 'Today');
    if (k === 6) { const q = await page.evaluate(() => { const hit = (x0, y0, x1, y1) => [...document.querySelectorAll('.peb,.pile .pl,.wm,.wk-p,#nav svg,#todayBtn')].some(e => { const r = e.getBoundingClientRect(); return r.width && r.right > x0 && r.left < x1 && r.bottom > y0 && r.top < y1; }); const W = innerWidth, H = innerHeight; return [hit(0, 0, W / 2, H / 2), hit(W / 2, 0, W, H / 2), hit(0, H / 2, W / 2, H), hit(W / 2, H / 2, W, H)]; }); check('Every quarter of Today holds a pebble, the pile or the lettering', q.every(Boolean), q); }
    await ctx.close();
  }
  check('The pile shows the right slots for 0 to 10, and for 11; the big number is the pebbles dropped (0.31.0)', bad.length === 0, bad);
}
// ---- 5. all-out sets wait for 30 workouts or the setting ----
// (0.31.0: a 3-minute day is "as you are" and has none, so these run the written program with the floor switch on)
for (const [name, extra, want] of [['12 workouts, setting untouched', { sessions: 12, allout: null }, false], ['12 workouts, turned on', { sessions: 12, allout: true }, true], ['30 workouts, setting untouched', { sessions: 30, allout: null }, true], ['30 workouts, turned off', { sessions: 30, allout: false }, false]]) {
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: mk(12, Object.assign({ lv: L(3), floorShort: true, program: { mins: 10 }, tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }, extra)) });
  await run(page, 500); await page.locator('#todayBtn').click(); await run(page, 600);
  let seen = false;
  for (let g = 0; g < 80 && !seen; g++) {
    const st = await page.evaluate(() => { const s = document.getElementById('session'); if (s.hidden) return 'closed'; const q = x => document.querySelector('#session ' + x); return q('#mvBack.ao') || q('.sides b.mx') ? 'ao' : (q('[data-a="skiprest"]') ? 'rest' : (q('[data-a="skip"]') ? 'skip' : (q('[data-a="close"]') || q('[data-a="feelsave"]') ? 'end' : 'wait'))); });
    if (st === 'ao') { seen = true; if (want && name.indexOf('30 workouts, setting') === 0) await audit(page, 'All-out set'); break; }
    if (st === 'closed' || st === 'end') break;
    if (st === 'rest') await page.locator('#session [data-a="skiprest"]').click(); else if (st === 'skip') await page.locator('#session [data-a="skip"]').click();
    await run(page, 400);
  }
  check('All-out sets, ' + name + ': ' + (want ? 'one appears' : 'none appears'), seen === want);
  await ctx.close();
}
// ---- 6. progress in the shape 0.25.3 saved it is read with nothing lost (the shape an old RUNG1 code carries); the other stops ----
{
  const old = { v: 2, placed: true, based: true, rung: 23, sessions: 25, streak: 9, best: 12, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 80 }, char: 'rio', hue: 'red', fit: 'ember', pb: { pushup: 18, plank: 75 }, goal: 'strong', goals: ['strong'], lv: { push: 2, legs: 1, core: 2, cardio: 1 }, mode: 'program', seenPlans: true, tapHints: 5 };
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: old });
  await run(page, 600);
  const s = await page.evaluate(() => window.SmoloCore.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1')))), today = await page.locator('#tab-today').innerText();
  check('Progress in the 0.25.3 shape is read: streak, pebbles, bests, unlocks (its partner and XP are dropped)', s.char === undefined && s.xp === undefined && s.pebbles === 23 && s.streak === 9 && s.best === 12 && s.pb.pushup === 18 && s.pb.plank === 75 && s.hue === 'red' && /Pebble 24/.test(today) && /Stack 3/.test(today), { pebbles: s.pebbles, streak: s.streak, pb: s.pb, hue: s.hue, fit: s.fit });
  check('A returning person keeps the phone’s light or dark setting', (await page.evaluate(() => document.documentElement.dataset.theme || '')) === '' && (s.theme === undefined || s.theme === 'auto'));
  for (const [tab, name] of [['trail', 'Trail'], ['stats', 'Stats'], ['you', 'You']]) { await page.locator('#nav [data-tab="' + tab + '"]').click(); await run(page, 500); await audit(page, name); }
  check('There is no League tab and no league screen', await page.evaluate(() => !document.querySelector('#nav [data-tab="league"]') && !document.getElementById('tab-league')));
  check('No XP in Stats either (build order version 4: no XP anywhere)', !/XP/.test(await page.locator('#tab-stats').innerText()));
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 700);
  await page.locator('#smolo').click(); await run(page, 600); await page.locator('#session [data-a="start"]').click(); await run(page, 6000);
  await audit(page, 'A move in progress');
  check('The move’s name stands behind the figure', (await page.locator('#mvBack').count()) === 1 && (await page.evaluate(() => { const n = document.querySelector('#sBody .s-name'); return n.classList.contains('vh') || n.classList.contains('sm'); })));
  await ctx.close();
}
// ---- 6b. an old RUNG1 backup code still loads, and a new code starts with SMOLO1 ----
{
  const old = { v: 2, placed: true, based: true, rung: 31, sessions: 33, streak: 6, best: 14, lastDone: '2026-12-06', xpByDate: { '2026-12-06': 80 }, char: 'kit', hue: 'pink', fit: 'team', pb: { pushup: 21 }, goal: 'lean', goals: ['lean'], lv: { push: 2, legs: 2, core: 1, cardio: 1 }, mode: 'program', seenPlans: true };
  const code = 'RUNG1.' + Buffer.from(JSON.stringify(old), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, viewport: { width: 390, height: 844 }, state: mk(2) });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await run(page, 500); await page.locator('#nav [data-tab="you"]').click(); await run(page, 700);
  await page.locator('#tab-you [data-a="backup"]').click(); await run(page, 500);
  const field = page.locator('#scrim textarea, #scrim input').first();
  await field.fill(code); await run(page, 100);
  await page.locator('#scrim [data-a="restore"]').click(); await run(page, 300);
  const said = await page.locator('#scrim .sheet').innerText();
  await page.locator('#scrim [data-a="restore"]').click(); await run(page, 600);
  const s = await ls(page);
  check('The look at pebble 150 was saved as "rung" before 0.26.0: an old code carrying it gets Spectrum', await page.evaluate(() => window.SmoloCore.normalize({ v: 2, placed: true, rung: 150, hue: 'rung' }).hue) === 'spectrum');
  check('An old RUNG1 code loads: pebbles, streak, bests, unlocks (its partner and XP are dropped)', s.pebbles === 31 && s.streak === 6 && s.best === 14 && s.pb.pushup === 21 && s.hue === 'pink' && s.char === undefined && s.xp === undefined && /31 pebbles/.test(said), { pebbles: s.pebbles, streak: s.streak, said: said.slice(0, 120) });
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 400); await page.locator('#tab-you [data-a="backup"]').click(); await run(page, 500);
  await field.fill('RUNG1.notacode'); await page.locator('#scrim [data-a="restore"]').click(); await run(page, 200);
  check('A bad code says to start with SMOLO1', /starting with SMOLO1\./.test(await page.locator('#scrim .sheet').innerText()));
  await ctx.close();
}
// ---- 7. the opening: a first open only, a tap skips it, a still frame under reduced motion ----
{
  const a = await open(URL, { follow: true, intro: true, viewport: { width: 390, height: 844 } });
  await run(a.page, 300);
  check('A first open plays the opening', await a.page.evaluate(() => { const i = document.getElementById('intro'); return !!i && i.classList.contains('first'); }));
  await a.page.locator('#intro').click(); await run(a.page, 50);
  check('A tap skips the opening', !(await a.page.evaluate(() => !!document.getElementById('intro'))));
  await a.ctx.close();
  const b = await open(URL, { kept: true, follow: true, program: true, intro: true, viewport: { width: 390, height: 844 }, state: mk(3) });
  await run(b.page, 200);
  check('A returning person gets the still mark', await b.page.evaluate(() => { const i = document.getElementById('intro'); return !!i && !i.classList.contains('first'); }));
  await run(b.page, 900); check('and it is gone within a second', !(await b.page.evaluate(() => !!document.getElementById('intro'))));
  await b.ctx.close();
}
check('No page errors', errors.length === 0, errors);
finish();
await browser.close();
