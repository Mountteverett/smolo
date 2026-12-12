// 0.25.3 on the public link, signed out, real clock: the all-out set (the rest that names the number to beat, the ALL OUT card, the marks, the
// button that says what it is for and beats) and the jumping jack's arms. One open only. Also runs against a local file:// path for a dry run.
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, ...(process.argv[2].startsWith('file:') ? {} : { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } }), args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 393, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
const out = [], ok = (n, v, x) => out.push((v ? 'PASS ' : 'FAIL ') + n + (v ? '' : ' -> ' + JSON.stringify(x)));
await page.goto(process.argv[2], { waitUntil: 'domcontentloaded', timeout: 45000 });
let f = null;
for (let i = 0; i < 400 && !f; i++) { await page.waitForTimeout(100); const fr = process.argv[2].startsWith('file:') ? page.mainFrame() : page.frames().find(x => x.url().includes('claudeusercontent.com')); if (fr && await fr.evaluate(() => !!document.getElementById('app') && !document.getElementById('scrim').hidden && !!document.querySelector('#scrim .charcard')).catch(() => false)) f = fr; }
if (!f) { console.log('FAIL the app never showed its first screen'); await browser.close(); process.exit(1); }
await page.waitForTimeout(2500);
const tapIn = sel => f.evaluate(s => { const e = document.querySelector(s); if (!e) return 'missing'; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (!(hit === e || e.contains(hit))) return 'covered'; (hit && typeof hit.click === 'function' ? hit : e).click(); return 'ok'; }, sel);
const ver = await f.evaluate(() => { const m = document.documentElement.innerHTML.match(/APP_VERSION='([^']+)'/); return m ? m[1] : ''; });
ok('the live page is 0.25.3', ver === '0.25.3', ver);
// ---------- the jumping jack, from the page's own figure code ----------
const j = await f.evaluate(() => { const C = window.RungCore, g = C.FIGS.jacks, a = g.kf[0], b = g.kf[1], mid = C.blendPose(g, a, b, .5, 1), old = C.lerpPose(a, b, .5), d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const t = document.createElement('div'); t.innerHTML = C.figMarkup('jacks', b, null, 'x', null, { ch: 'ace' }); const els = [...t.querySelectorAll('.live .cj')];
  return { arc: g.arc === true, span: +(mid.w2[0] - mid.w1[0]).toFixed(1), was: +(old.w2[0] - old.w1[0]).toFixed(1), arm: +d(mid.e1, mid.w1).toFixed(1), armWas: +d(old.e1, old.w1).toFixed(1), meet: +(b.w2[0] - b.w1[0]).toFixed(1), head: els.findIndex(e => e.classList.contains('c-head')), n: els.length }; });
ok('jumping jacks: halfway up the hands are out to the sides with the arms at full length (blended the old way they were 9 apart with the forearm folded to a stub), they meet overhead, and the head is drawn over the arms', j.arc && j.span >= 36 && j.was <= 13 && j.arm >= 8.3 && j.armWas <= 2 && j.meet <= 2 && j.head === 16 && j.n === 18, j);
// ---------- set up as someone the app gives an all-out set to, then skip ahead to the rest before it ----------
await tapIn('#scrim .charcard[data-c="rio"]'); await page.waitForTimeout(1100);
await tapIn('#scrim [data-goal="strong"]'); await page.waitForTimeout(400); await tapIn('#scrim [data-a="next"]'); await page.waitForTimeout(1300);
for (const v of [2, 2, 2, 2, 0]) { await tapIn('#scrim .opt[data-v="' + v + '"]'); await page.waitForTimeout(900); }   // 10 to 24 push-ups, 25 to 49 squats, a plank of 1 to 2 minutes, active a few times a week, jumping is fine
await tapIn('#scrim [data-a="next"]'); await page.waitForTimeout(1300);
await tapIn('#scrim [data-mins="10"]'); await page.waitForTimeout(1300);
await tapIn('#scrim [data-a="later"]'); await page.waitForTimeout(1500);
const lv = await f.evaluate(() => JSON.parse(localStorage.getItem('rung.progress.v1')).lv);
await tapIn('#todayBtn'); await page.waitForTimeout(3400);
const ui = () => f.evaluate(() => { const q = s => document.querySelector('#session ' + s), c = document.getElementById('sCard'), btn = q('#sActions .btn.primary');
  return { acts: [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(), name: (q('.s-name:not(.vh)') || {}).textContent || '', n: (document.getElementById('doseN') || {}).textContent, u: (document.getElementById('doseU') || {}).textContent || '', rest: !!q('.resttake'), nx: (q('.rt-amt') || {}).textContent || '',
    card: c.hidden ? '' : c.dataset.word, btn: btn ? btn.textContent : '', pill: (q('#effort') || {}).textContent || '', marks: [...document.querySelectorAll('#marks .mrk')].map(m => m.dataset.k + ':' + m.dataset.v + (m.classList.contains('on') ? '*' : '')).join(' '),
    go: !!q('#sActions .beat.go .ring.go'), ringAnim: q('#sActions .ring') ? getComputedStyle(q('#sActions .ring')).animationName : '' }; });
let r = null;
for (let g = 0; g < 80 && !r; g++) { const s = await ui(), a = s.acts.split(',');
  if (s.rest && /All out/.test(s.nx)) { r = s; break; }
  if (a.includes('feelsave') || a.includes('close')) break;
  if (a.includes('skiprest')) await tapIn('#session [data-a="skiprest"]'); else if (a.includes('skip')) await tapIn('#session [data-a="skip"]');
  await page.waitForTimeout(450); }
ok('at Intermediate the workout has an all-out set, and the rest before it names the number to beat', !!r && /^All out\. Beat your (best, )?\d+$/.test(r.nx), [lv, r]);
if (r) {
  await page.waitForTimeout(5600); await page.screenshot({ path: 'out17/pub253-rest.png' });
  await tapIn('#session [data-a="skiprest"]'); await page.waitForTimeout(700);
  const c = await ui(); await page.screenshot({ path: 'out17/pub253-card.png' });
  ok('the set opens on the ALL OUT card, with the hi-vis pill, the marks and the button already in place under it', c.card === 'ALL OUT' && c.pill === 'All out' && /^set:\d+ (best:\d+ )?top:\d+$/.test(c.marks) && c.btn === 'Tap when you’re done' && c.acts === 'slower,faster,maxdone,backstep,skip', c);
  ok('the button beats with the count-in', c.go && c.ringAnim === 'ping', c);
  await page.waitForTimeout(3000); let s = await ui();
  for (let k = 0; k < 40 && !(s.u !== 'get set' && /^\d+$/.test(s.n)); k++) { await page.waitForTimeout(150); s = await ui(); }
  await page.screenshot({ path: 'out17/pub253-count.png' });
  ok('the count names the number to beat from the first rep, and the card is gone', /^beat your (best, )?\d+$/.test(s.u) && s.card === '' && Number(s.n) >= 1, s);
  await f.evaluate(() => document.querySelectorAll('#sActions .go').forEach(e => e.classList.remove('go')));
  const n0 = s.n; for (let k = 0; k < 60; k++) { s = await ui(); if (s.n !== n0) break; await page.waitForTimeout(100); }
  ok('and the button beats again as the next rep begins', s.n !== n0 && s.go, s);
  await page.waitForTimeout(2200);
  const t = await tapIn('#session [data-a="maxdone"]'); await page.waitForTimeout(900); const e = await ui();
  ok('a tap on it ends the set and rest follows', t === 'ok' && e.rest, [t, e]);
}
ok('no page errors', errs.length === 0, errs);
console.log(out.join('\n')); await browser.close();
