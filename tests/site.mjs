import { APP_URL, APP_FILE, WEB_FILE } from './where.mjs';
// 0.26.1: Smolo on its own address. The web build is a small site (page, manifest, service worker, icons) served here from app/dist the way
// GitHub Pages serves it. Checks: what each build carries, a tester's code on every event, opening with no network, and the Home Screen sheet.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { browser, open, run, still, check, finish } from './lib6.mjs';

const DIST = path.dirname(WEB_FILE);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname, f = p === '/claude.html' ? APP_FILE : path.join(DIST, p === '/' ? 'index.html' : p);
  if ((f !== APP_FILE && !f.startsWith(DIST)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
}).listen(0);
const SITE = 'http://localhost:' + server.address().port + '/';

function decode(req) {
  const buf = req.postDataBuffer(); if (!buf) return [];
  let txt;
  try { txt = zlib.gunzipSync(buf).toString('utf8'); } catch (e) { txt = buf.toString('utf8'); }
  if (/^data=/.test(txt)) { try { txt = Buffer.from(decodeURIComponent(txt.slice(5)), 'base64').toString('utf8'); } catch (e) {} }
  try { const j = JSON.parse(txt); return Array.isArray(j) ? j : (j.batch || [j]); } catch (e) { return []; }
}
const posthog = log => async ctx => ctx.route(/posthog\.com/, async route => {
  const req = route.request(), u = new URL(req.url());
  if (u.host === 'us-assets.i.posthog.com') return route.continue();
  if (/^\/(e|i\/v0\/e|batch|capture)\/?$/.test(u.pathname)) { decode(req).forEach(e => log.push(e)); return route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' }); }
  return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
});
const settle = async page => { for (let i = 0; i < 8; i++) { await run(page, 1000); await new Promise(r => setTimeout(r, 120)); } };
const sheetKind = page => page.evaluate(() => { const s = document.getElementById('scrim'); return s.hidden ? '' : s.dataset.kind; });
const done = { v: 2, placed: true, based: true, setup: 0, pebbles: 1, sessions: 1, streak: 1, best: 1, lastDone: '2026-12-07' };
const quiet = ctx => ctx.addInitScript(() => { try { if (!localStorage.getItem('smolo.tester.v1')) localStorage.setItem('smolo.tester.v1', JSON.stringify({ id: 'tester-quiet-0001', share: false, joined: false, at: 1 })); } catch (e) {} });

// ---------- what each build carries ----------
{
  const art = fs.readFileSync(APP_FILE, 'utf8'), web = fs.readFileSync(WEB_FILE, 'utf8');
  const man = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.webmanifest'), 'utf8')), sw = fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8');
  const ver = /APP_VERSION='([^']+)'/.exec(web)[1];
  check('both builds let the page reach the screen edges, so safe-area padding can keep it clear of the notch and the home bar', /viewport-fit=cover/.test(art) && /viewport-fit=cover/.test(web) && /env\(safe-area-inset-top\)/.test(web));
  check('the web build names its manifest, Home Screen icon and link preview; the Claude build names none of them', /rel="manifest"/.test(web) && /apple-touch-icon/.test(web) && /<title>Smolo\. Workouts start at 3 minutes\.<\/title>/.test(web) && /apple-mobile-web-app-title" content="Smolo"/.test(web) && /og:title" content="Smolo\. Workouts start at 3 minutes\."/.test(web) && !/rel="manifest"|og:title|apple-touch-icon|SITE_HEAD/.test(art));
  check('the manifest opens Smolo standalone from its own folder, with its icons beside it', man.name === 'Smolo' && man.display === 'standalone' && man.start_url === './' && man.icons.every(i => fs.existsSync(path.join(DIST, i.src))), man);
  check('the service worker carries the release in its cache name, so a new release replaces the old copy', sw.includes("'smolo-" + ver + "'") && !sw.includes('%VERSION%'), ver);
}

// ---------- a tester's code rides on every event ----------
{
  const log = [];
  const { ctx, page } = await open(SITE + '?t=s03', { follow: true, setup: posthog(log) });
  await run(page, 400);
  const welcome = await sheetKind(page);
  await page.locator('#scrim [data-a="join"]').click();
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  const t = await page.evaluate(() => JSON.parse(localStorage.getItem('smolo.tester.v1')));
  const coded = log.filter(e => e.properties && e.properties.tester_code === 'S03').map(e => e.event), all = log.map(e => e.event);
  check('a tester link (?t=s03) is kept with the tester record, read in capitals', welcome === 'welcome' && t.code === 'S03' && !t.internal, t);
  check('every event after joining carries tester_code S03, except PostHog\'s own $identify (app_opened and tester_joined included)', all.length >= 3 && coded.length === all.filter(n => n !== '$identify').length && coded.includes('app_opened') && coded.includes('tester_joined'), [all, coded]);
  check('the person carries tester_code too', log.some(e => (e.$set && e.$set.tester_code === 'S03') || (e.properties && e.properties.$set && e.properties.$set.tester_code === 'S03')), log.map(e => e.event));
  await ctx.close();
}
{
  const log = [];
  const { ctx, page } = await open(SITE + '?t=E01', { follow: true, setup: posthog(log) });
  await run(page, 400); await page.locator('#scrim [data-a="join"]').click(); await settle(page);
  const t = await page.evaluate(() => JSON.parse(localStorage.getItem('smolo.tester.v1')));
  check('an E code is the team\'s own phone: kept, and marked internal so it can be filtered out', t.code === 'E01' && t.internal === true, t);
  await ctx.close();
}

// ---------- opens with no network after one visit ----------
{
  const { ctx, page } = await open(SITE, { state: done, setup: quiet });
  const ready = await page.evaluate(() => navigator.serviceWorker.ready.then(r => !!r.active).catch(() => false));
  await page.reload(); await still(page, 300);
  const controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
  await ctx.setOffline(true);
  await page.reload(); await still(page, 300);
  const off = await page.evaluate(() => ({ title: document.title, app: !!document.getElementById('app'), pebbles: JSON.parse(localStorage.getItem('smolo.progress.v1')).pebbles }));
  check('after one visit the page opens with the network off, progress intact', ready && controlled && off.title === 'Smolo. Workouts start at 3 minutes.' && off.app && off.pebbles === 1, [ready, controlled, off]);
  await ctx.setOffline(false); await ctx.close();
}
{
  const { ctx, page } = await open(SITE + 'claude.html', { state: done });   // the Claude build, served the same way
  await run(page, 400); await new Promise(r => setTimeout(r, 500));
  check('the Claude build registers no service worker', await page.evaluate(() => navigator.serviceWorker.getRegistrations().then(r => r.length)) === 0);
  await ctx.close();
}

// ---------- the Home Screen sheet: once, on the open after a first workout ----------
const iphone = ctx => quiet(ctx).then(() => ctx.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1', configurable: true }); }));
const android = ctx => quiet(ctx).then(() => ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const e = new Event('beforeinstallprompt'); e.prompt = () => { window.__prompted = true; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); }); }));
{
  const { ctx, page } = await open(SITE, { state: done, setup: iphone });
  await run(page, 1700);
  const k = await sheetKind(page), txt = await page.evaluate(() => document.getElementById('scrim').innerText.replace(/\n+/g, ' | '));
  check('on an iPhone, on the open after a first workout, the sheet says where Safari keeps the button', k === 'home' && txt === 'Keep Smolo on your home screen | Tap the Share button, then Add to Home Screen. | Got it | Not now', txt);
  await page.locator('#scrim .link[data-a="x"]').click(); await run(page, 500);
  await page.reload(); await run(page, 1700);
  check('it shows once: the next open has no sheet', await sheetKind(page) === '' && await page.evaluate(() => JSON.parse(localStorage.getItem('smolo.progress.v1')).homeAsked === true));
  await ctx.close();
}
{
  const { ctx, page } = await open(SITE, { state: done, setup: android });
  await run(page, 1700);
  const txt = await page.evaluate(() => document.getElementById('scrim').innerText.replace(/\n+/g, ' | '));
  check('a browser with its own install prompt gets a button for it', txt === 'Keep Smolo on your home screen | It opens like an app, even offline. | Add to Home Screen | Not now', txt);
  await page.locator('#scrim [data-a="install"]').click(); await run(page, 300);
  check('and the button opens that prompt', await page.evaluate(() => window.__prompted === true));
  await ctx.close();
}
{
  const { ctx, page } = await open(SITE, { state: done, setup: quiet });
  await run(page, 1700);
  check('a browser that can do neither gets no sheet', await sheetKind(page) !== 'home');
  await ctx.close();
}
{
  const { ctx, page } = await open(SITE, { follow: true, setup: iphone });
  await run(page, 1700);
  check('a first open never gets it (the promise comes first)', await sheetKind(page) !== 'home');
  await ctx.close();
}
{
  const { ctx, page } = await open(APP_URL, { state: done });
  await run(page, 1700);
  check('the Claude build never offers it', await sheetKind(page) !== 'home');
  await ctx.close();
}

// ---------- the health line ----------
{
  const { ctx, page } = await open(APP_URL, { follow: true });
  await run(page, 400);
  const pr = await page.evaluate(() => { const f = document.querySelector('#scrim .pr-fine'); return f ? f.textContent : ''; });
  check('the promise carries the short health line', pr === 'Not medical advice. Stop if anything hurts.', pr);
  await ctx.close();
}

finish();
await browser.close(); server.closeAllConnections(); server.close();
