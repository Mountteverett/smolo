// 0.25.2 on the public link, signed out, real clock: eight reasons and more than one pick, the length step as stopwatches with no XP, and a pop-up that pulls down and away. One open only.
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
const bar = await f.evaluate(() => getComputedStyle(document.querySelector('#scrim .sheet'), '::before').display);
await tapIn('#scrim .charcard[data-c="rio"]'); await page.waitForTimeout(1100);
const g0 = await f.evaluate(() => ({ h: document.querySelector('#scrim .ci-pane .h1').textContent, ids: [...document.querySelectorAll('#scrim [data-goal]')].map(b => b.dataset.goal).join(), next: document.querySelector('#scrim [data-a="next"]').textContent }));
await tapIn('#scrim [data-goal="stress"]'); await page.waitForTimeout(400); await tapIn('#scrim [data-goal="strong"]'); await page.waitForTimeout(400);
const g1 = await f.evaluate(() => { const S = JSON.parse(localStorage.getItem('rung.progress.v1')); return { goals: S.goals.join(), goal: S.goal, on: [...document.querySelectorAll('#scrim [data-goal][aria-pressed="true"]')].map(b => b.dataset.goal).join(), lead: [...document.querySelectorAll('#scrim [data-goal][data-lead]')].map(b => b.dataset.goal).join(), next: document.querySelector('#scrim [data-a="next"]').textContent, still: !!document.querySelector('#scrim [data-goal]') }; });
ok('setup asks "What brings you here?" with eight reasons, shows no grab bar, and waits for a pick', bar === 'none' && g0.h === 'What brings you here?' && g0.ids === 'strong,lean,feel,habit,weight,stress,health,back' && g0.next === 'Pick one to go on', [bar, g0]);
ok('two picks are both kept, in order; the first leads and sets the kind of workout; Next is on', g1.goals === 'stress,strong' && g1.goal === 'feel' && g1.on === 'strong,stress' && g1.lead === 'stress' && g1.next === 'Next' && g1.still, g1);
await page.screenshot({ path: 'out17/pub252-goals.png' });
await tapIn('#scrim [data-a="next"]'); await page.waitForTimeout(1300);
for (let k = 0; k < 5; k++) { await tapIn('#scrim .opt[data-v="1"]'); await page.waitForTimeout(900); }
await tapIn('#scrim [data-a="next"]'); await page.waitForTimeout(1300);
const L = await f.evaluate(() => { const pane = document.querySelector('#scrim .ci-pane'), bs = [...pane.querySelectorAll('[data-mins]')]; return { h: pane.querySelector('.h1').textContent, xp: /xp/i.test(pane.innerText) || bs.some(b => /xp/i.test(b.getAttribute('aria-label') || '')), tiles: bs.map(b => b.dataset.mins + ':' + (b.querySelector('.crown') ? 'watch' : 'ring') + ':' + b.querySelector('.qtx').textContent + b.querySelector('.qtu').textContent).join() }; });
ok('the length step shows six stopwatches with the minutes inside and no XP', L.h === 'How long is a usual workout?' && !L.xp && L.tiles === '3:watch:3min,5:watch:5min,10:watch:10min,15:watch:15min,20:watch:20min,30:watch:30min', L);
await page.screenshot({ path: 'out17/pub252-length.png' });
await tapIn('#scrim [data-mins="5"]'); await page.waitForTimeout(1300);
const P = await f.evaluate(() => [...document.querySelectorAll('#scrim .pgrows li')].map(l => l.innerText.replace(/\s+/g, ' ').trim()));
ok('the program names the lead goal and counts the other', P.includes('Goal Stress less +1') && P.includes('A usual workout 5 minutes'), P);
await tapIn('#scrim [data-a="later"]'); await page.waitForTimeout(1500);
const ver = await f.evaluate(() => { const m = document.documentElement.innerHTML.match(/APP_VERSION='([^']+)'/); return m ? m[1] : null; });
ok('the live page is 0.25.2', ver === '0.25.2', ver);
// ---------- pull the XP sheet down and away, with touch events made inside the page ----------
const drag = (sel, dy, opt) => f.evaluate(async ({ sel, dy, opt }) => { const el = document.querySelector(sel), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y0 = r.top + (opt.at || 14);
  const ev = (type, y) => { const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: y }); el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], changedTouches: [t] })); };
  const wait = ms => new Promise(r2 => setTimeout(r2, ms));
  ev('touchstart', y0); for (let i = 1; i <= 6; i++) { await wait(45); ev('touchmove', y0 + dy * i / 6); }
  await wait(180); ev('touchmove', y0 + dy);
  const mid = Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);
  ev('touchend', y0 + dy); return mid; }, { sel, dy, opt: opt || {} });
await tapIn('#chipXp'); await page.waitForTimeout(1200);
const x0 = await f.evaluate(() => { const sc = document.getElementById('scrim'); return { open: !sc.hidden, grab: getComputedStyle(sc.firstElementChild, '::before').display !== 'none' }; });
const mid1 = await drag('#scrim .sheet', 50); await page.waitForTimeout(500);
const x1 = await f.evaluate(() => ({ open: !document.getElementById('scrim').hidden, ty: Math.round(new DOMMatrixReadOnly(getComputedStyle(document.querySelector('#scrim .sheet')).transform).m42) }));
ok('the XP sheet has its grab bar; a short pull moves it with the finger and it settles back', x0.open && x0.grab && mid1 >= 46 && mid1 <= 52 && x1.open && x1.ty === 0, [x0, mid1, x1]);
const mid2 = await drag('#scrim .sheet', 160);
const x2 = await f.evaluate(() => { const g = document.querySelector('.scrim.out'); return { open: !document.getElementById('scrim').hidden, ghost: !!g, anim: g ? getComputedStyle(g.firstElementChild).animationName : '', pull: g ? g.firstElementChild.style.getPropertyValue('--pull') : '' }; });
await page.waitForTimeout(250); await page.screenshot({ path: 'out17/pub252-pull.png' }); await page.waitForTimeout(500);
const x3 = await f.evaluate(() => ({ ghost: !!document.querySelector('.scrim.out') }));
ok('a long pull closes it: it slides on down from where the finger left it, then is gone', mid2 >= 150 && !x2.open && x2.ghost && x2.anim === 'sheetout' && x2.pull === '160.0px' && !x3.ghost, [mid2, x2, x3]);
ok('no page errors', errs.length === 0, errs);
console.log(out.join('\n')); await browser.close();
