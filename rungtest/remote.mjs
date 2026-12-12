// Progress in the viewer's account. Inside Claude the host offers a database (window.claude.use('db')); the app reads the person's saved
// progress from it on opening and writes every change back. No such host exists in a test browser, so this suite stands one in: a
// database in the page's memory that records what is written and can be made to fail.
import { browser, open, run, still, ls, check, errors, finish } from './lib6.mjs';
const URL = process.env.RUNG_URL || 'file:///home/claude/rung-web/dist-artifact/index.html';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
// what the stand-in host holds: doc is the saved progress (or null), fail makes the next writes fail with that error code
const host = (doc, fail) => ctx => ctx.addInitScript(([doc, fail]) => {
  const db = window.__db = { doc, fail: fail || [], writes: [], subs: [] };
  const snap = () => ({ exists: !!db.doc, data: () => JSON.parse(JSON.stringify(db.doc)), metadata: { fromCache: false } });
  const ref = { set(v) { if (db.fail.length) { const code = db.fail.shift(); return Promise.reject(Object.assign(new Error(code), { code })); } db.doc = JSON.parse(JSON.stringify(v)); db.writes.push(db.doc); return Promise.resolve(); },
    onSnapshot(cb) { db.subs.push(cb); setTimeout(() => cb(snap()), 30); } };
  db.push = v => { db.doc = v; db.subs.forEach(cb => cb(snap())); };   // another phone saved
  window.claude = { use: name => Promise.resolve(name === 'user' ? { id: () => Promise.resolve('person-1') } : (name === 'db' ? { collection: () => ({ doc: () => ref }) } : null)) };
}, [doc, fail]);
const db = page => page.evaluate(() => ({ writes: window.__db.writes.length, last: window.__db.writes[window.__db.writes.length - 1] || null, doc: window.__db.doc }));
const line = page => page.evaluate(() => (document.getElementById('saveLine') || {}).textContent || '');
const you = async page => { await page.locator('#nav [data-tab="you"]').click(); await run(page, 350); };
try {
  // ---------- a new phone, and the account already holds progress (in the shape the app saved before 0.26.0) ----------
  { const old = { v: 2, epoch: 0, updatedAt: 1765000000000, placed: true, based: true, rung: 23, xp: 2310, sessions: 25, streak: 4, best: 12, lastDone: '2026-12-07', xpByDate: { '2026-12-07': 80 }, char: 'rio', hue: 'red', fit: 'ember', pb: { pushup: 18 }, goal: 'strong', lv: L(2) };
    const { ctx, page } = await open(URL, { follow: true, setup: host(old) });
    await run(page, 3000); await still(page, 300);
    const s = await ls(page), ui = await page.evaluate(() => ({ sheet: !document.getElementById('scrim').hidden, eye: document.getElementById('todayEye').textContent, streak: document.getElementById('streakN').textContent, hue: document.documentElement.dataset.hue }));
    check('a new phone takes the progress the account holds, with no setup: pebbles, streak, bests and color (saved as rung and XP before 0.26.0)', s.pebbles === 23 && s.streak === 4 && s.pb.pushup === 18 && s.xp === undefined && !ui.sheet && ui.eye === 'Pebble 24' && ui.streak === '4' && ui.hue === 'red', [s.pebbles, s.streak, ui]);
    await you(page);
    check('and You says that progress follows the account', /syncs to your account/.test(await line(page)), await line(page));
    // a change here is written back, in the new shape
    await page.locator('#you [data-a="theme"]').click(); await run(page, 400);
    const w = await db(page);
    check('a change on this phone is written to the account, in today’s shape', w.writes >= 1 && w.last.pebbles === 23 && w.last.rung === undefined && w.last.xp === undefined && (w.last.theme === 'light' || w.last.theme === 'dark'), [w.writes, w.last && w.last.pebbles, w.last && w.last.theme]);
    // another phone saves more: this one follows
    await page.evaluate(() => { const d = JSON.parse(JSON.stringify(window.__db.doc)); d.pebbles = 24; d.sessions = 26; d.updatedAt = Date.now() + 5000; window.__db.push(d); }); await run(page, 300);
    await page.locator('#nav [data-tab="today"]').click(); await run(page, 350);
    check('when another phone saves a workout, this one shows it', (await ls(page)).pebbles === 24 && (await page.locator('#todayEye').textContent()) === 'Pebble 25');
    await ctx.close(); }
  // ---------- this phone is ahead of the account ----------
  { const local = { v: 2, epoch: 0, updatedAt: 1765100000000, placed: true, based: true, pebbles: 12, sessions: 12, streak: 2, best: 5, lastDone: '2026-12-07', did: { '2026-12-07': 1 }, goal: 'strong', lv: L(1) };
    const stale = Object.assign({}, local, { pebbles: 9, sessions: 9, updatedAt: 1764000000000 });
    const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: local, setup: host(stale) });
    await run(page, 800); await still(page, 200); await run(page, 300);
    const w = await db(page), s = await ls(page);
    check('a phone that is ahead keeps its own progress and writes it to the account', s.pebbles === 12 && w.writes >= 1 && w.doc.pebbles === 12 && w.doc.sessions === 12, [s.pebbles, w.writes, w.doc.pebbles]);
    // a save that arrives in the middle of a workout waits for the workout to end
    await page.locator('#todayBtn').click(); await run(page, 600);
    await page.evaluate(() => { const d = JSON.parse(JSON.stringify(window.__db.doc)); d.pebbles = 20; d.sessions = 20; d.updatedAt = Date.now() + 9000; window.__db.push(d); }); await run(page, 300);
    const mid = (await ls(page)).pebbles;
    await page.locator('#sQuit').click(); await run(page, 200); await page.locator('#scrim [data-a="leave"]').click(); await run(page, 600);
    check('progress from another phone does not interrupt a workout: it is taken when the workout closes', mid === 12 && (await ls(page)).pebbles === 20 && (await page.locator('#todayEye').textContent()) === 'Pebble 21', [mid, (await ls(page)).pebbles]);
    await ctx.close(); }
  // ---------- the account cannot be written ----------
  { const local = { v: 2, epoch: 0, updatedAt: 1765100000000, placed: true, based: true, pebbles: 12, sessions: 12, streak: 2, best: 5, lastDone: '2026-12-07', did: { '2026-12-07': 1 }, goal: 'strong', lv: L(1) };
    const a = await open(URL, { kept: true, follow: true, program: true, dials: false, state: local, setup: host(null, ['unavailable']) });
    await run(a.page, 800); await still(a.page, 200); await run(a.page, 4000);
    const w1 = await db(a.page); await you(a.page);
    check('a write that fails because the service is away is tried again, and then lands', w1.writes >= 1 && w1.doc && w1.doc.pebbles === 12 && /syncs to your account/.test(await line(a.page)), [w1.writes, await line(a.page)]);
    await a.ctx.close();
    const b = await open(URL, { kept: true, follow: true, program: true, dials: false, state: local, setup: host(null, ['permission-denied']) });
    await run(b.page, 800); await still(b.page, 200); await run(b.page, 4000); await you(b.page);
    const w2 = await db(b.page);
    await b.page.locator('#you [data-a="theme"]').click(); await run(b.page, 400);
    check('a write that is refused stops the syncing, says so plainly, and the phone keeps its progress', w2.writes === 0 && /saved on this phone/.test(await line(b.page)) && (await db(b.page)).writes === 0 && (await ls(b.page)).pebbles === 12, [w2.writes, await line(b.page)]);
    await b.ctx.close(); }
  // ---------- a host with no database (as the stand-in used to be): the app waits for it, then starts as a new person ----------
  { const { ctx, page } = await open(URL, { follow: true, setup: c => c.addInitScript(() => { window.claude = { use: () => Promise.resolve(null) }; }) });
    await run(page, 1000); const early = await page.evaluate(() => !document.getElementById('scrim').hidden);
    await run(page, 2000); await still(page, 300);
    check('inside a host that offers no database, the first screen waits up to 2.5 s for saved progress, then shows the promise', !early && await page.locator('#scrim .pr').count() === 1, early);
    await ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the account suite ran to the end', false, String(e.message).split('\n').slice(0, 3)); }
finish();
await browser.close();
