// 0.24.0 on the public link, signed out: the version, the effort rules in the live code, and the backup sheet. One open only.
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' }, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 393, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
const out = [], ok = (n, v, x) => out.push((v ? 'PASS ' : 'FAIL ') + n + (v ? '' : ' -> ' + JSON.stringify(x)));
await page.goto(process.argv[2], { waitUntil: 'domcontentloaded', timeout: 45000 });
let f = null;
for (let i = 0; i < 400 && !f; i++) { await page.waitForTimeout(100); const fr = page.frames().find(x => x.url().includes('claudeusercontent.com')); if (fr && await fr.evaluate(() => !!document.getElementById('app') && !document.getElementById('scrim').hidden && !!document.querySelector('#scrim .charcard')).catch(() => false)) f = fr; }
if (!f) { console.log('FAIL the app never showed its first screen'); await browser.close(); process.exit(1); }
await page.waitForTimeout(2500);
const tapIn = sel => f.evaluate(s => { const e = document.querySelector(s); if (!e) return 'missing'; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (!(hit === e || e.contains(hit))) return 'covered'; (hit && typeof hit.click === 'function' ? hit : e).click(); return 'ok'; }, sel);
await tapIn('#scrim .charcard[data-c="rio"]'); await page.waitForTimeout(1100);
await tapIn('#scrim [data-goal="strong"]'); await page.waitForTimeout(1300);
for (let k = 0; k < 5; k++) { await tapIn('#scrim .opt[data-v="1"]'); await page.waitForTimeout(900); }
await tapIn('#scrim [data-a="next"]'); await page.waitForTimeout(1100);
await tapIn('#scrim [data-mins="10"]'); await page.waitForTimeout(1300);
await tapIn('#scrim [data-a="later"]'); await page.waitForTimeout(900);
const ver = await f.evaluate(() => { const m = document.documentElement.innerHTML.match(/APP_VERSION='([^']+)'/); return m ? m[1] : ''; });
ok('the live page is 0.24.0', ver === '0.24.0', ver);
const rules = await f.evaluate(() => { const C = window.RungCore, L = n => ({ push: n, legs: n, core: n, cardio: n }), mk = l => C.normalize({ v: 2, placed: true, based: true, rung: 8, goal: 'strong', lv: L(l), pb: { pushup: 30 } }); const p1 = C.buildPlan(mk(1), 9, true), p3 = C.buildPlan(mk(3), 9, true), reps = p => p.steps.filter(x => x.kind === 'reps').reduce((t, x) => t + x.amt, 0); return { b: reps(p1), a: reps(p3), eff: p3.steps.filter(x => x.eff).length, max: p3.steps.filter(x => x.max).length, low: p1.steps.filter(x => x.eff || x.max).length }; });
ok('the live rules: an Advanced push day carries working sets and max sets, and several times a Beginner’s reps (' + rules.b + ' vs ' + rules.a + ')', rules.eff > 6 && rules.max === 3 && rules.low === 0 && rules.a >= 4 * rules.b, rules);
const d22 = await f.evaluate(async () => { await document.fonts.ready; const faces = [...document.fonts].filter(x => x.status === 'loaded').map(x => x.family.replace(/"/g, '') + ' ' + x.weight); const links = [...document.querySelectorAll('link[rel="stylesheet"]')].length; const hit = ['brand', 'chipStreak', 'chipXp', 'buddy'].map(id => { const el = document.getElementById(id), b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2; const on = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); }; return on(cx, cy - 21) && on(cx, cy + 21) && on(cx - 21, cy) && on(cx + 21, cy); }); return { faces, links, hit, body: getComputedStyle(document.body).fontFamily.split(',')[0], nav: getComputedStyle(document.querySelector('#nav button')).fontSize }; });
ok('the fonts are inside the live page and in use, no outside stylesheet (' + d22.faces.length + ' faces loaded)', d22.links === 0 && d22.faces.some(x => /^Barlow/.test(x)) && d22.faces.some(x => /^Big Shoulders/.test(x)) && /Barlow/.test(d22.body), d22);
ok('the top bar answers a tap 21px off the middle of each chip, and tab labels are 13px', d22.hit.every(Boolean) && d22.nav === '13px', d22);
const d24 = await f.evaluate(() => { const C = window.RungCore, L = n => ({ push: n, legs: n, core: n, cardio: n }), mk = o => C.normalize(Object.assign({ v: 2, placed: true, streak: 3, best: 3, saves: 2, lastDone: '2026-12-07', xpByDate: { '2026-12-07': 50 }, goal: 'strong', lv: L(3) }, o)); const s = mk({ days: 3 }), e = C.settle(s, '2026-12-10'); const lost = mk({ days: 7, saves: 0, streak: 9, best: 9 }); C.settle(lost, '2026-12-10'); const back = C.complete(lost, '2026-12-11', 50, 5); const cap = mk({ xpByDate: { '2026-12-08': 550 } }); const oc = C.complete(cap, '2026-12-08', 100, 10); const ids = C.buildPlan(mk({ up: { decline: 'declineslow' } }), 9, true, 20794).steps.map(x => x.id); return { rest: e && e.type, streak: s.streak, saves: s.saves, back: back.back, after: lost.streak, cap: oc.xp, slow: ids.includes('declineslow') && !ids.includes('decline'), name: C.MOVES.declineslow.name, fresh: C.fresh().saves }; });
ok('the live streak rules: rest days keep it (3 becomes 5, no save spent), a 5-minute comeback brings 9 days back, one day pays 600 XP at most', d24.rest === 'rested' && d24.streak === 5 && d24.saves === 2 && d24.back === 9 && d24.after === 10 && d24.cap === 50 && d24.fresh === 2, d24);
ok('the live workout rules: a stepped-up Advanced person gets "' + d24.name + '" in place of the feet-up push-up', d24.slow && d24.name === 'Slow decline push-up', d24);
await tapIn('#chipStreak'); await page.waitForTimeout(1200);
const sw = await f.evaluate(() => { const q = s => document.querySelector('#scrim ' + s); return { days: q('#swDays') ? q('#swDays').textContent : '', pause: !!q('[data-a="pause"]'), text: (q('.sw') || { innerText: '' }).innerText.replace(/\n+/g, ' ').slice(0, 300) }; });
ok('the live streak sheet shows the plan (workout days a week) and the pause, and no longer says a missed day puts it out', /^[2-7]$/.test(sw.days) && sw.pause && !/goes out|Repair/.test(sw.text), sw);
await tapIn('#scrim [data-a="x"]'); await page.waitForTimeout(800);
await tapIn('#buddy'); await page.waitForTimeout(900);
ok('You has the backup row', (await tapIn('#you [data-a="backup"]')) === 'ok'); await page.waitForTimeout(1000);
const bk = await f.evaluate(() => { const s = document.querySelector('.sheet'); return { h: s.querySelector('.h1').textContent, code: window.RungCore.backupCode().slice(0, 6), round: !!window.RungCore.readBackup(window.RungCore.backupCode()) }; });
ok('the backup sheet opens and a code made here reads back', bk.h === 'Keep your progress safe' && bk.code === 'RUNG1.' && bk.round, bk);
await page.screenshot({ path: 'shots41/pub21-backup.png' });
ok('no page errors', errs.length === 0, errs);
console.log(out.join('\n')); await browser.close();
