// 0.22.0 on the public link, signed out: the version, the effort rules in the live code, and the backup sheet. One open only.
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
ok('the live page is 0.22.0', ver === '0.22.0', ver);
const rules = await f.evaluate(() => { const C = window.RungCore, L = n => ({ push: n, legs: n, core: n, cardio: n }), mk = l => C.normalize({ v: 2, placed: true, based: true, rung: 8, goal: 'strong', lv: L(l), pb: { pushup: 30 } }); const p1 = C.buildPlan(mk(1), 9, true), p3 = C.buildPlan(mk(3), 9, true), reps = p => p.steps.filter(x => x.kind === 'reps').reduce((t, x) => t + x.amt, 0); return { b: reps(p1), a: reps(p3), eff: p3.steps.filter(x => x.eff).length, max: p3.steps.filter(x => x.max).length, low: p1.steps.filter(x => x.eff || x.max).length }; });
ok('the live rules: an Advanced push day carries working sets and max sets, and several times a Beginner’s reps (' + rules.b + ' vs ' + rules.a + ')', rules.eff > 6 && rules.max === 3 && rules.low === 0 && rules.a >= 4 * rules.b, rules);
const d22 = await f.evaluate(async () => { await document.fonts.ready; const faces = [...document.fonts].filter(x => x.status === 'loaded').map(x => x.family.replace(/"/g, '') + ' ' + x.weight); const links = [...document.querySelectorAll('link[rel="stylesheet"]')].length; const hit = ['brand', 'chipStreak', 'chipXp', 'buddy'].map(id => { const el = document.getElementById(id), b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2; const on = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); }; return on(cx, cy - 21) && on(cx, cy + 21) && on(cx - 21, cy) && on(cx + 21, cy); }); return { faces, links, hit, body: getComputedStyle(document.body).fontFamily.split(',')[0], nav: getComputedStyle(document.querySelector('#nav button')).fontSize }; });
ok('the fonts are inside the live page and in use, no outside stylesheet (' + d22.faces.length + ' faces loaded)', d22.links === 0 && d22.faces.some(x => /^Barlow/.test(x)) && d22.faces.some(x => /^Big Shoulders/.test(x)) && /Barlow/.test(d22.body), d22);
ok('the top bar answers a tap 21px off the middle of each chip, and tab labels are 13px', d22.hit.every(Boolean) && d22.nav === '13px', d22);
await tapIn('#buddy'); await page.waitForTimeout(900);
ok('You has the backup row', (await tapIn('#you [data-a="backup"]')) === 'ok'); await page.waitForTimeout(1000);
const bk = await f.evaluate(() => { const s = document.querySelector('.sheet'); return { h: s.querySelector('.h1').textContent, code: window.RungCore.backupCode().slice(0, 6), round: !!window.RungCore.readBackup(window.RungCore.backupCode()) }; });
ok('the backup sheet opens and a code made here reads back', bk.h === 'Keep your progress safe' && bk.code === 'RUNG1.' && bk.round, bk);
await page.screenshot({ path: 'shots41/pub21-backup.png' });
ok('no page errors', errs.length === 0, errs);
console.log(out.join('\n')); await browser.close();
