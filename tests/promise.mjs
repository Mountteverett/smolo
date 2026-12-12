// The promise is the product (build order 5.1, 0.26.1): "Three minutes. That's the whole workout." A workout runs no longer than the length it
// names, plus ten seconds; a three-minute workout runs three minutes at most. Checked on the model of the clock for every workout, length and
// level, and on the clock itself for a first open.
import { APP_URL } from './where.mjs';
import { browser, open, run, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;

// ---------- every workout, every length, every level, on the model ----------
{ const { ctx, page } = await open(URL, { follow: true }); await run(page, 300);
  const r = await page.evaluate(() => {
    const C = window.SmoloCore, over = [], three = [], n = { pick: 0, own: 0 };
    const L = k => ({ push: k, legs: k, core: k, cardio: k });
    for (let rung = 1; rung <= C.WRITTEN.length + 10; rung++) for (let lv = 0; lv <= 3; lv++) for (const mins of [0].concat(C.TIMES)) for (const style of ['strength', 'stretch']) {
      if (style === 'stretch' && !mins) continue;
      const st = C.normalize({ pebbles: rung - 1, placed: true, based: true, lv: L(lv), prep: { warm: 30, cool: 30 } });
      st.tune = { mins, focus: 'auto', gear: 'none', style, seed: 0 };
      const p = C.buildPlan(st, rung), secs = C.runSecs(p, st);
      n[p.kind === 'pick' ? 'pick' : 'own']++;
      if (secs > p.mins * 60 + 10) over.push([rung, lv, mins, style, p.kind, p.mins, secs]);
      if (p.mins === 3 && secs > 180) three.push([rung, lv, mins, style, secs]);
    }
    return { over: over.slice(0, 8), nOver: over.length, three, n };
  });
  check('every workout at every length and level runs no longer than it names, plus 10 s (' + r.n.pick + ' picks, ' + r.n.own + ' set by the dial)', r.nOver === 0, r);
  check('a workout that names 3 min runs 180 s at most', r.three.length === 0, r.three);
  const first = await page.evaluate(() => { const C = window.SmoloCore, st = C.fresh(), p = C.buildPlan(st, 1); return { mins: p.mins, secs: C.runSecs(p, st) }; });
  check('the program\'s first workout names 3 min and fits in 175 s on the model', first.mins === 3 && first.secs <= 175, first);
  await ctx.close(); }

// ---------- a first open, on the clock: new to this, and starting again ----------
for (const begin of ['fresh', 'again']) {
  const { ctx, page } = await open(URL, { follow: true }); await run(page, 600);
  const promise = await page.evaluate(() => document.getElementById('scrim').innerText);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 450);
  await page.locator('#scrim [data-begin="' + begin + '"]').click(); await run(page, 300);
  const said = [];
  const t0 = await page.evaluate(() => Date.now());
  let end = '';
  for (let g = 0; g < 4000 && !end; g++) {
    const st = await page.evaluate(() => { const q = s => document.querySelector('#session ' + s); if (document.getElementById('session').hidden) return 'closed';
      for (const a of ['feelsave', 'close']) if (q('[data-a="' + a + '"]')) return a;
      for (const a of ['start', 'done', 'maxdone', 'counted', 'stophold']) if (q('[data-a="' + a + '"]')) return a; return 'run'; });
    said.push(...(await page.evaluate(() => (document.getElementById('session').innerText.match(/\b\d+ min\b/g) || []))));
    if (['feelsave', 'close', 'closed'].includes(st)) { end = st; break; }
    if (st !== 'run') await page.locator('#session [data-a="' + st + '"]').click();
    await run(page, 100);
  }
  const secs = (await page.evaluate(() => Date.now()) - t0) / 1000;
  const who = begin === 'fresh' ? 'new to this' : 'starting again';
  check('a first open (' + who + '): the promise says three minutes and the button "Start 3 min"', /Three minutes\. That’s the whole workout\./.test(promise) && /Start 3 min/.test(promise), promise);
  check('its first workout runs 180 s or less on the clock, from the tap on Start to the reward (' + who + ')', end === 'feelsave' && secs <= 180, { end, secs });
  check('and nothing in it says any length but 3 min (' + who + ')', said.length > 0 && said.every(x => x === '3 min'), [...new Set(said)]);
  await ctx.close(); }

check('no page errors', errors.length === 0, errors.slice(0, 5));
finish();
await browser.close();
