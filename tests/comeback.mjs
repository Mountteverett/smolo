import { APP_URL } from './where.mjs';
// 0.31.0: the comeback pebble (claude/smolo-031-drawings.md): a sunrise in place of the eyes on every pebble in S.cb, its two-hop drop,
// and the comeback sound with its haptics. Old saves have none marked.
import { browser, open, run, still, playThrough, ls, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', lv: L(1) };
const lost = Object.assign({}, base, { days: 7, streak: 6, best: 6, saves: 0, lastDone: '2026-12-04', did: { '2026-12-04': 1 } });
const spy = page => page.evaluate(() => { window.__vib = []; navigator.vibrate = ms => { window.__vib.push([ms, Date.now()]); return true; }; });
const toComeback = async page => {
  await run(page, 600); await still(page, 500);
  if (await page.evaluate(() => document.getElementById('scrim').hidden)) { await page.locator('#nav [data-tab="you"]').click(); await run(page, 400); await page.locator('#you [data-a="repair"]').click(); await run(page, 700); await still(page, 400); }
  await page.locator('#scrim [data-a="fix"]').click(); await run(page, 700);
  return playThrough(page);
};
try {
  // ---------- the mark ----------
  { const { ctx, page } = await open(URL, { kept: true, state: base });
    const m = await page.evaluate(() => {
      const old = document.querySelectorAll('.pb-cb').length;
      const sv = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.style.width = '96px'; s.innerHTML = window.SmoloCore.pebIn(k); document.body.appendChild(s); return s; };
      const cb = sv('cb'), st = sv('stone'), fill = el => getComputedStyle(el).fill, acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      const r = { eyes: cb.querySelectorAll('.pb-e').length, sun: !!cb.querySelector('.pb-sun'), line: !!cb.querySelector('.pb-hz'), same: cb.querySelector('.pb-b').getAttribute('d') === st.querySelector('.pb-b').getAttribute('d'),
        fill: fill(cb.querySelector('.pb-b')), stone: fill(st.querySelector('.pb-b')), sunFill: fill(cb.querySelector('.pb-sun')), ink: getComputedStyle(cb.querySelector('.pb-b')).stroke, acc,
        old, cbList: JSON.stringify(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /smolo|rung/i.test(k)) || '{}') || '{}').cb || null) };
      cb.remove(); st.remove(); return r; });
    check('the comeback pebble is the same outline, chalk like every dropped pebble, with a sunrise in ink and no eyes', m.eyes === 0 && m.sun && m.line && m.same && m.fill === m.stone && m.sunFill === m.ink, m);
    check('an old save has no comeback marked: no sunrise anywhere on Today', m.old === 0, m);
    await ctx.close(); }

  // ---------- the comeback workout: the pebble it drops carries the sunrise ----------
  { const { ctx, page } = await open(URL, { kept: true, program: true, dials: false, state: lost });
    const r = await toComeback(page);
    await spy(page);
    const n0 = await page.evaluate(() => window.SmoloCore.sfxLog().length);
    if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); }
    await run(page, 200);
    const d0 = await page.evaluate(() => { const g = document.querySelector('#rwPile .pl.land, #rwPile .pl[style*="hidden"]'); return { at: window.SmoloCore.smolo().at, x: window.SmoloCore.smolo().x, cb: document.querySelectorAll('#rwPile .pb-cb').length, eyes: g ? g.querySelectorAll('.pb-e').length : -1 }; });
    await run(page, 500);   // 700 ms from the reward: landed at 360, the first hop started at 600
    const d1 = await page.evaluate(() => ({ x: window.SmoloCore.smolo().x, moving: document.getElementById('smA').getAnimations().length > 0, yellow: !document.getElementById('smA').classList.contains('bw') }));
    await run(page, 580);
    const d2 = await page.evaluate(() => ({ x: window.SmoloCore.smolo().x }));
    await run(page, 600);
    const d3 = await page.evaluate(() => ({ x: window.SmoloCore.smolo().x, at: window.SmoloCore.smolo().at }));
    check('the comeback drop: the copy is the sunrise pebble, Smolo turns yellow and hops twice in place, then goes on as usual', d0.at === 'reward' && d0.cb === 1 && d1.moving && d1.yellow && d1.x === d0.x && d2.x === d0.x && d3.x !== d0.x && d3.at === 'reward', { d0, d1, d2, d3 });
    const snd = await page.evaluate(n0 => window.SmoloCore.sfxLog().slice(n0), n0), vib = await page.evaluate(() => window.__vib);
    const tail = vib.slice(-3), gaps = tail.slice(1).map((v, k) => v[1] - tail[k][1]);
    check('the comeback sound plays once with the drop (after the clack), and the haptics are light, light, medium, 110 ms apart', snd.filter(s => s === 'comeback').length === 1 && snd.indexOf('clack') < snd.indexOf('comeback') && tail.map(v => v[0]).join() === '10,10,20' && gaps.every(g => Math.abs(g - 110) <= 15), { snd, vib });
    const st = await ls(page);
    check('the save lists the pebble as a comeback', Array.isArray(st.cb) && st.cb.length === 1 && st.cb[0] === st.pebbles, { cb: st.cb, pebbles: st.pebbles });
    await ctx.close();
    const again = await open(URL, { kept: true, program: true, dials: false, state: Object.assign({}, st, { dials: false }) }); const p2 = again.page; await run(p2, 600); await still(p2, 400);
    const today = await p2.evaluate(() => document.querySelectorAll('#pileHost .pb-cb').length);
    await p2.locator('#nav [data-tab="trail"]').click(); await run(p2, 600);
    const trail = await p2.evaluate(() => ({ top: document.querySelectorAll('#trailList .tr-top .pb-cb').length, row: [...document.querySelectorAll('#trailList .trw')].filter(b => b.querySelector('.pb-cb')).map(b => b.getAttribute('aria-label')) }));
    check('the pebble keeps its sunrise on Today\'s pile and on the Trail, where it is read aloud as a comeback', today === 1 && trail.top === 1 && trail.row.length === 1 && /a comeback/.test(trail.row[0]), { today, trail });
    await again.ctx.close(); }

  // ---------- an ordinary workout: no sunrise, no comeback sound ----------
  { const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 300);
    await page.evaluate(() => { const s = window.SmoloCore.session(); s.steps.splice(1); s.steps[0].amt = 5; });
    await run(page, 1900); await page.locator('#sActions [data-a="start"]').click(); await run(page, 1200 + 3200 + 5000); await run(page, 2000);
    const save = page.locator('#sActions [data-a="feelsave"]'); if (await save.count()) { await save.click(); }
    await run(page, 200); const x0 = await page.evaluate(() => window.SmoloCore.smolo().x);
    await run(page, 500);
    const o = await page.evaluate(() => ({ cb: document.querySelectorAll('#rwPile .pb-cb').length, snd: window.SmoloCore.sfxLog().filter(s => s === 'comeback').length, x: window.SmoloCore.smolo().x }));
    const st = await ls(page);
    check('an ordinary drop has no sunrise and no comeback sound, and Smolo goes straight on', o.cb === 0 && o.snd === 0 && o.x !== x0 && (st.cb || []).length === 0, { o, cb: st.cb });
    // "Send today's pebble" (0.31.0): the picture and the words go to the share sheet
    await page.evaluate(() => { window.__sh = []; navigator.canShare = d => !!(d && d.files); navigator.share = d => { window.__sh.push({ text: d.text, files: (d.files || []).map(f => [f.name, f.type, f.size]) }); return Promise.resolve(); }; });
    await run(page, 1500); await page.waitForTimeout(400);
    const btn = await page.locator('#sActions [data-a="send"]').innerText().catch(() => '');
    await page.locator('#sActions [data-a="send"]').click(); await page.waitForTimeout(300);
    const sh = await page.evaluate(() => window.__sh);
    check('after a workout, "Send today’s pebble" opens the share sheet with a picture of the pile and the words "Did my workout today. Pebble {n} on Smolo." and the link', btn === 'Send today’s pebble' && sh.length === 1 && /^Did my workout today\. Pebble 9 on Smolo\. https:\/\/mountteverett\.github\.io\/smolo\/$/.test(sh[0].text) && sh[0].files.length === 1 && sh[0].files[0][1] === 'image/png' && sh[0].files[0][2] > 2000, { btn, sh });
    await ctx.close(); }

  // ---------- reduced motion: no hops; the pebble is down and the sound plays ----------
  { const { ctx, page } = await open(URL, { kept: true, program: true, dials: false, reduced: true, state: lost });
    const r = await toComeback(page);
    if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); }
    await run(page, 300);
    const m = await page.evaluate(() => ({ cb: document.querySelectorAll('#rwPile .pb-cb').length, snd: window.SmoloCore.sfxLog().filter(s => s === 'comeback').length, anims: document.getElementById('smA') ? document.getElementById('smA').getAnimations().map(a => a.effect.getKeyframes().map(k => k.transform || '').join('>')).filter(t => /translate/.test(t)) : [] }));
    check('reduced motion: the sunrise pebble is already down, Smolo does not hop, and the comeback sound plays', m.cb === 1 && m.snd === 1 && m.anims.length === 0, m);
    await ctx.close(); }

  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the comeback suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
