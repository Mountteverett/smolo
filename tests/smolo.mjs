// 0.28.1 (build order 6, claude/smolo-guided-look.md): Smolo comes along. One Smolo, the yellow pebble, hops from the promise to the question,
// onto the begin card, onto the Start button, points at the tap zones on the first workout, and rests on the meter. Never during a move,
// never over the figure, the numbers or a label, silent, and still under reduced motion.
import { APP_URL } from './where.mjs';
import { browser, open, run, still, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 } };
// every animation asked of Smolo is logged: its first and middle keyframes' transform
const logAnims = async ctx => ctx.addInitScript(() => { window.__sm = []; const an = Element.prototype.animate; Element.prototype.animate = function (k, o) { if (this.closest && this.closest('#smA')) window.__sm.push({ t: Date.now(), k: (k || []).map(x => x.transform || (x.opacity != null ? 'o' + x.opacity : '')).join('|') }); return an.call(this, k, o); }; });
const sm = page => page.evaluate(() => { const a = document.getElementById('smA'), r = a && !a.hidden ? a.firstChild.getBoundingClientRect() : null, s = window.SmoloCore.smolo();
  return Object.assign({ cls: a ? a.className : '', box: r ? { l: r.left, t: r.top, r: r.right, b: r.bottom, cx: (r.left + r.right) / 2 } : null }, s); });
// Smolo's box against named things on screen: the boxes it overlaps (1 px of slack)
const hits = (page, sels) => page.evaluate(sels => { const a = document.getElementById('smA'); if (!a || a.hidden) return ['hidden'];
  const r = a.firstChild.getBoundingClientRect(), out = [], hit = (b, n) => { if (b.width && b.height && r.left < b.right - 1 && r.right > b.left + 1 && r.top < b.bottom - 1 && r.bottom > b.top + 1) out.push(n); };
  for (const s of sels) for (const e of document.querySelectorAll(s)) { if (s.endsWith(' b') || s.endsWith('.cue') || s.endsWith('.h1') || s.endsWith('.rt-name')) { const g = document.createRange(); g.selectNodeContents(e); for (const b of g.getClientRects()) hit(b, s); } else hit(e.getBoundingClientRect(), s); }
  if (sels.includes('strip')) { const z = document.getElementById('zSkip').getBoundingClientRect(); hit({ left: z.right - 36, right: z.right, top: z.top, bottom: z.bottom, width: 36, height: z.height }, 'skip strip'); }
  return out; }, sels);
const visibleSmolos = page => page.evaluate(() => [...document.querySelectorAll('#smA:not([hidden]) .pb-today,#scrim .pb-today,#session .pb-today,.ci-ghost .pb-today')].filter(e => { const r = e.getBoundingClientRect(); let v = r.width > 0 && r.bottom > 0 && r.top < innerHeight; for (let x = e; x && v; x = x.parentElement) { const c = getComputedStyle(x); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity === 0 || x.hidden) v = false; } return v; }).length);

// ---------- a first open, at three widths ----------
for (const W of [320, 390, 430]) {
  const { ctx, page } = await open(URL, { follow: true, intro: true, viewport: { width: W, height: 760 }, setup: logAnims });
  await run(page, 1500); await run(page, 50);
  const pr = await page.evaluate(() => ({ pane: !!document.querySelector('#scrim .ci-pane.prin'), yellow: !!document.querySelector('#scrim .pr-smolo .pb-today'), line: document.querySelector('#scrim .pr-line').textContent, lock: document.querySelector('#scrim .pr-top').getAnimations().length, intro: !!document.getElementById('intro'), asked: window.SmoloCore.sfxAsked().length }));
  if (W === 390) check('the opening hands over to the promise as it leaves: the lockup moves to its place, the promise builds in, and its pebble is the yellow Smolo', pr.pane && pr.yellow && pr.lock > 0 && !pr.intro, pr);
  if (W === 390) check('the promise says the copy chat\'s line', pr.line === 'You’re 3 minutes from your first pebble.', pr.line);
  await run(page, 1200); await still(page, 900);
  check(W + ' px: on the promise there is one Smolo', (await visibleSmolos(page)) === 1);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 50); await still(page, 700);
  const q = await page.evaluate(() => { const ts = [...document.querySelectorAll('#scrim [data-begin]')].map(b => b.getBoundingClientRect()), p = document.querySelector('#scrim .ci-pane').getBoundingClientRect();
    return { h: document.querySelector('#scrim .h1').textContent, side: Math.abs(ts[0].top - ts[1].top) < 1, gaps: [ts[0].left - p.left, p.right - ts[1].right], top: ts[0].top, mid: (p.left + p.right) / 2, labels: [...document.querySelectorAll('#scrim [data-begin] b')].map(b => b.textContent) }; });
  const s1 = await sm(page);
  check(W + ' px: the question in Everett\'s words; the two answers side by side, centered (equal gaps within 1 px)', q.h === 'Are you new to working out, or starting again?' && q.side && Math.abs(q.gaps[0] - q.gaps[1]) <= 1 && q.labels.join() === 'New to this,Starting again', q);
  check(W + ' px: Smolo hopped off the promise to stand above the answers, centered, 6 px over them', s1.on && s1.at === 'question' && Math.abs(s1.box.b - (q.top - 6)) <= 1.5 && Math.abs(s1.box.cx - q.mid) <= 2, { s1, q });
  check(W + ' px: on the question there is one Smolo, clear of the question and the answers\' labels', (await visibleSmolos(page)) === 1 && (await hits(page, ['#scrim .h1', '#scrim [data-begin] b'])).length === 0, await hits(page, ['#scrim .h1', '#scrim [data-begin] b']));
  const before = await page.evaluate(() => window.SmoloCore.sfxAsked().length);
  await run(page, 3000); await run(page, 3600); await still(page, 300);
  const play = await page.evaluate(() => window.__sm.filter(x => /translateY/.test(x.k)).length), after = await page.evaluate(() => window.SmoloCore.sfxAsked().length);
  check(W + ' px: 3 s after landing it plays once, hopping onto each answer and back; silent', play >= 4 && after === before, { play, sounds: after - before });
  // the answer counts at the tap; a second tap during the hop does nothing
  await page.locator('#scrim [data-begin="fresh"]').click(); const atTap = await page.evaluate(() => JSON.parse(localStorage.getItem('smolo.progress.v1') || '{}').placed);
  await run(page, 100); await page.locator('#scrim [data-begin="again"]').click({ force: true }); await run(page, 100);
  const mid = await page.evaluate(() => ({ lv: JSON.parse(localStorage.getItem('smolo.progress.v1')).lv, open: !document.getElementById('session').hidden }));
  check(W + ' px: the answer counts at the tap, the workout opens after Smolo\'s hop, and a second tap during it does nothing', atTap === true && mid.lv.push === 0 && !mid.open, { atTap, mid });
  await run(page, 500);
  // the begin card
  const card = await page.evaluate(() => { const c = document.getElementById('sCard'), s = window.SmoloCore.session(); return { on: !c.hidden, letters: c.querySelectorAll('.bw,.wm-l').length, segs: c.querySelectorAll('.bc-segs i').length, w: c.querySelector('.bc-segs i').offsetWidth, steps: s.steps.length }; });
  check(W + ' px: the begin card has no lettering, and one segment per move, 24 px wide', card.on && card.letters === 0 && card.segs === card.steps && card.w === 24, card);
  await still(page, 700); const s2 = await sm(page), sp = await page.evaluate(() => document.querySelector('#sCard .bc-sm').getBoundingClientRect());
  check(W + ' px: Smolo hops from the answer to the middle of the card, on its ground line, at --sm-l', s2.at === 'card' && Math.abs(s2.box.b - sp.bottom) <= 1.5 && Math.abs(s2.box.cx - (sp.left + sp.right) / 2) <= 2 && Math.round(s2.box.r - s2.box.l) === 96, { s2, sp });
  await run(page, 1300); await still(page, 420);
  const fly = await page.evaluate(() => { const a = [...document.querySelectorAll('#sCard .bc-segs i')].map(x => x.getBoundingClientRect()), b = [...document.querySelectorAll('#sSegs i')].map(x => x.getBoundingClientRect());
    return a.map((r, k) => Math.max(Math.abs(r.left - b[k].left), Math.abs(r.right - b[k].right), Math.abs(r.top + r.height / 2 - (b[k].top + b[k].height / 2)))).reduce((m, x) => Math.max(m, x), 0); });
  check(W + ' px: the segments fly up and end on the progress bar\'s segments (within 1 px)', fly <= 1, fly);
  // Start
  await still(page, 400); const s3 = await sm(page), btn = await page.evaluate(() => document.querySelector('#sActions [data-a="start"]').getBoundingClientRect());
  check(W + ' px: Smolo lands on the Start button\'s top edge at its right end, at --sm-s', s3.at === 'start' && Math.abs(s3.box.b - btn.top) <= 1.5 && Math.abs(s3.box.r - (btn.right - 16)) <= 1.5 && Math.round(s3.box.r - s3.box.l) === 40, { s3, btn });
  const hs = await hits(page, ['#sActions [data-a="start"]>*', '#sBody .cue', '#sBody .dose', '#stage', '#sActions [data-a="start"]']);
  check(W + ' px: on Start, Smolo is clear of the label, the cue, the amount and the figure; one Smolo', hs.filter(h => h !== '#sActions [data-a="start"]').length === 0 && (await visibleSmolos(page)) === 1, hs);
  const n0 = await page.evaluate(() => window.__sm.length); await run(page, 12000); await still(page, 300);
  const nudges = await page.evaluate(n0 => window.__sm.slice(n0).filter(x => { const y = (x.k.match(/translateY\(([-\d.]+)px\)/g) || []).map(v => parseFloat(v.slice(11))); return y.length === 3 && Math.abs(y[0] - y[1] - 10) < .01 && y[0] === y[2]; }).length, n0);
  check(W + ' px: it nudges the button now and then, four times at most', nudges >= 1 && nudges <= 4, nudges);
  // the first workout: Smolo points at the zones, then is gone before the count-in
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 700);
  await page.waitForTimeout(300); const z1body = await page.evaluate(() => document.getElementById('sBody').className + (getComputedStyle(document.querySelector('#sBody .cue')).opacity === '0' ? '' : ' cue-shown'));
  const z1 = await page.evaluate(() => ({ cls: document.getElementById('sZones').className, at: window.SmoloCore.smolo().at, arm: document.getElementById('smA').className }));
  await run(page, 400); const z2 = await page.evaluate(() => document.getElementById('sZones').className);
  await run(page, 400); const z3 = await page.evaluate(() => document.getElementById('sZones').className);
  await run(page, 520); const z4 = await page.evaluate(() => ({ s: window.SmoloCore.smolo(), sub: window.SmoloCore.session().sub, asked: window.SmoloCore.sfxAsked() }));
  check(W + ' px: first workout: Smolo points at back, then pause, then skip, then is gone as the count-in starts', /h-l/.test(z1.cls) && z1.at === 'zones' && /arm-l/.test(z1.arm) && /h-m/.test(z2) && /h-r/.test(z3) && !z4.s.on && z4.sub === 'ready', { z1, z2, z3, z4: z4.s, sub: z4.sub });
  check(W + ' px: while it points, the move\'s words step back, so Smolo is never over them (only the figure and the number stay)', /zhint/.test(z1body) && !/cue-shown/.test(z1body), z1body);
  const names = await page.evaluate(() => [...document.querySelectorAll('#sZones button')].map(b => b.getAttribute('aria-label')).join());
  check(W + ' px: the zones keep their names for screen readers', names === 'Back,Pause,Skip move', names);
  // never during a move
  await run(page, 3500); await still(page, 300);
  const mv = await page.evaluate(() => ({ s: window.SmoloCore.smolo(), hidden: document.getElementById('smA').hidden, sayPeb: (() => { const b = document.querySelector('#session .say'); return b ? getComputedStyle(b, '::before').display : 'none'; })() }));
  check(W + ' px: while the move runs there is no Smolo, and no small pebble before the bubble', !mv.s.on && mv.hidden && mv.sayPeb === 'none', mv);
  // rest
  for (let g = 0; g < 200; g++) { if (await page.locator('#sBody .resttake').count()) break; await run(page, 400); }
  await run(page, 700); await still(page, 700);
  const r1 = await sm(page), bar = await page.evaluate(() => document.getElementById('bar').getBoundingClientRect()), anim = await page.evaluate(() => getComputedStyle(document.querySelector('#smA .smq')).animationIterationCount);
  check(W + ' px: rest: Smolo sits on the meter at its left end, eyes closed, breathing', r1.at === 'rest' && Math.abs(r1.box.b - bar.top) <= 1.5 && r1.box.l >= bar.left && r1.box.l <= bar.left + bar.width * .04 + 2 && /shut/.test(r1.cls) && /breathe/.test(r1.cls) && anim === 'infinite', { r1, bar });
  check(W + ' px: rest: clear of the seconds and the skip strip', (await hits(page, ['#doseN', 'strip'])).length === 0, await hits(page, ['#doseN', 'strip']));
  const nt = await page.evaluate(() => window.__sm.length); await run(page, 2400); await still(page, 400); await run(page, 700); await still(page, 1300);
  const r2 = await sm(page), tilt = await page.evaluate(nt => window.__sm.slice(nt).some(x => /rotate\(-9deg\)/.test(x.k)), nt);
  check(W + ' px: at 3 s the next move comes in; Smolo opens its eyes and leans toward it, clear of the seconds, the figure, its name and the skip strip', r2.at === 'rest' && !/shut/.test(r2.cls) && tilt && (await hits(page, ['#doseN', '#stage', '#sBody .rt-name', 'strip'])).length === 0, { r2, tilt, hits: await hits(page, ['#doseN', '#stage', '#sBody .rt-name', 'strip']) });
  check(W + ' px: no Smolo in the rest\'s preview of the next move', (await page.evaluate(() => document.querySelectorAll('#sBody .rt-next .pb-today').length)) === 0 && (await visibleSmolos(page)) === 1);
  await page.locator('#sZones [data-a="skiprest"]').click(); await run(page, 50);
  check(W + ' px: rest ends: Smolo leaves as the next move grows in', !(await sm(page)).on);
  await ctx.close();
}

// ---------- a tap during the opening jumps to the promise, and does not start anything ----------
{ const { ctx, page } = await open(URL, { follow: true, intro: true }); await run(page, 500);
  await page.mouse.click(195, 380); await run(page, 30);
  const r = await page.evaluate(() => ({ intro: !!document.getElementById('intro'), promise: !document.getElementById('scrim').hidden && !!document.querySelector('#scrim .pr'), building: !!document.querySelector('#scrim .prin'), session: !document.getElementById('session').hidden }));
  check('a tap at 500 ms of the first open shows the promise as it ends, at once, and starts no workout', !r.intro && r.promise && !r.building && !r.session, r);
  await ctx.close(); }

// ---------- a later workout: Smolo drops onto the card and onto Start; Start sends it away before the count ----------
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, { lv: L(1) }), setup: logAnims }); await run(page, 400);
  await page.locator('#todayBtn').click(); await run(page, 100);
  const c = await sm(page); check('a later workout: Smolo drops onto the begin card', c.on && c.at === 'card');
  await run(page, 1400); await still(page, 700); const s = await sm(page);
  check('then hops onto the Start button', s.on && s.at === 'start');
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 10);
  const g = await page.evaluate(() => ({ s: window.SmoloCore.smolo(), counts: window.SmoloCore.sfxAsked().filter(n => n === 'count').length }));
  check('Start sends it away, and it is gone before the first count sound', !g.s.on && g.counts <= 1, g);
  await ctx.close(); }

// ---------- reduced motion: Smolo appears where it ends up, and nothing of it moves ----------
{ const { ctx, page } = await open(URL, { follow: true, reduced: true, setup: logAnims }); await run(page, 600);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 50); await page.waitForTimeout(200);
  const q = await sm(page);
  await page.locator('#scrim [data-begin="fresh"]').click(); await run(page, 200); await run(page, 900); await run(page, 50); await page.waitForTimeout(200);
  const s = await sm(page), btn = await page.evaluate(() => document.querySelector('#sActions [data-a="start"]').getBoundingClientRect());
  const moved = await page.evaluate(() => window.__sm.filter(x => /translate|scale|rotate/.test(x.k)).length);
  check('reduced motion: Smolo stands above the answers, then on Start, at once; nothing of it moves (no hop, squash, nudge or tilt)', q.at === 'question' && s.at === 'start' && Math.abs(s.box.b - btn.top) <= 1.5 && moved === 0, { q: q.at, s: s.at, moved });
  await page.locator('#sActions [data-a="start"]').click(); await run(page, 1300);
  const z = await page.evaluate(() => ({ cls: document.getElementById('sZones').className, sub: window.SmoloCore.session().sub }));
  check('reduced motion: the three zones shade together while Smolo stands still, then the count-in starts', z.sub === 'ready', z);
  await ctx.close(); }

check('no page errors', errors.length === 0, errors.slice(0, 5));
finish();
await browser.close();
