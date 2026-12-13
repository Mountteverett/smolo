import { APP_URL } from './where.mjs';
// Sounds (0.27.0, the brand system): every sound is a struck stone, the clack's own recipe changed only in pitch, level, count and room. Each one is
// drawn into a buffer by the app's own code and measured, since a test cannot listen.
import { browser, open, check, finish, run, ls, playThrough, errors, step } from './lib6.mjs';
const URL = process.argv[2] || APP_URL;
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
const log = page => page.evaluate(() => { const l = window.SmoloCore.sfxLog(), n = l.slice(); l.length = 0; return n; });
const NAMES = ['clack', 'go', 'set', 'count', 'switch', 'rep', 'notch', 'allout', 'stop', 'half', 'comeback'];

// ---------- what each sound is, measured ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const m = await page.evaluate(async names => {
    // the strike is made from noise; a fixed seed makes every run measure the same sound
    let z = 20261212; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647;
    const C = window.SmoloCore, sr = 44100, out = {};
    const meas = x => {
      let peak = 0, at = 0, clip = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) { peak = a; at = i; } if (a >= .999) clip++; }
      const on = x.findIndex(v => Math.abs(v) > peak * .05); let end = 0; const fl = peak * Math.pow(10, -50 / 20); for (let i = x.length - 1; i >= 0; i--) if (Math.abs(x[i]) > fl) { end = i; break; }
      let first = 0; for (let i = 0; i < 8; i++) first = Math.max(first, Math.abs(x[i])); let tail = 0; for (let i = x.length - 2000; i < x.length; i++) tail = Math.max(tail, Math.abs(x[i]));
      return { peak, peakMs: at / sr * 1000, onMs: on / sr * 1000, lenMs: end / sr * 1000, first, tail, clip };
    };
    for (const name of names) out[name] = meas(await C.renderSfx(name, 0, 2, 2, 'exact'));
    // a notch's pitch rises with its stop: the strongest band in the first 30 ms, stop 0 against stop 4 of 5
    const goertzel = (x, f, n1) => { const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = 0; i < n1; i++) { const s = x[i] + c * s1 - s2; s2 = s1; s1 = s; } return Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)); };
    const pitch = async i => { const x = await C.renderSfx('notch', i, 5, .3, 'dry'); let best = 0, bf = 0; for (let k = 0; k < 160; k++) { const f = 800 * Math.pow(2, k / 48), v = goertzel(x, f, Math.floor(sr * .03)); if (v > best) { best = v; bf = f; } } return bf; };
    const rms = (x, a, b) => { let e = 0; const i0 = Math.floor(sr * a), i1 = Math.floor(sr * b); for (let i = i0; i < i1; i++) e += x[i] * x[i]; return Math.sqrt(e / (i1 - i0)); };
    const dry = await C.renderSfx('set', 0, 2, 1, 'dry'), wet = await C.renderSfx('set', 0, 2, 1, 'exact');
    const room = 20 * Math.log10(Math.max(Math.sqrt(Math.max(0, Math.pow(rms(wet, .1, .3), 2) - Math.pow(rms(dry, .1, .3), 2))), 1e-9) / Math.max(rms(wet, 0, .03), 1e-9));
    return { out, low: await pitch(0), high: await pitch(4), room, kits: 'KITS' in C || 'NOTE' in C };
  }, NAMES);
  const R = m.out, P = n => R[n].peak;
  check('the sound sets are gone: no KITS or notes left in the app', !m.kits);
  check('no sound clips, and the loudest stays under 0.8 of full scale', NAMES.every(n => R[n].clip === 0 && R[n].peak < .8), NAMES.map(n => n + ' ' + R[n].peak.toFixed(3)));
  check('the clack is the loudest sound; then go, set, count and switch, rep, notch', P('clack') > P('go') && P('go') > P('set') && P('set') > P('rep') && P('count') > P('rep') && P('rep') > P('notch') && Math.abs(P('count') - P('switch')) < .02, NAMES.map(n => n + ' ' + P(n).toFixed(3)));
  check('every sound starts from silence and ends in silence (no clicks at the edges)', NAMES.every(n => R[n].first < .001 && R[n].tail < .001), NAMES.filter(n => !(R[n].first < .001 && R[n].tail < .001)));
  check('every sound begins within 8 ms of being asked for, and a single stone peaks within 8 ms of its strike', NAMES.every(n => R[n].onMs < 8) && ['go', 'set', 'count', 'rep', 'notch'].every(n => R[n].peakMs - R[n].onMs <= 8), NAMES.map(n => n + ' ' + R[n].onMs.toFixed(1) + '/' + (R[n].peakMs - R[n].onMs).toFixed(1)));
  check('short and dry: a rep and a notch are over in 120 ms, a set rings out within 0.5 s', R.rep.lenMs < 120 && R.notch.lenMs < 120 && R.set.lenMs < 500, NAMES.map(n => n + ' ' + Math.round(R[n].lenMs)));
  check('a notch rises with its stop (the last of five is higher than the first)', m.high > m.low * 1.3, [Math.round(m.low), Math.round(m.high)]);
  check('the comeback sound (0.31.0) is level -4: 4 dB under the clack, within 1 dB (claude/smolo-031-drawings.md), and rings longer than halfway', Math.abs(20 * Math.log10(P('comeback') / P('clack')) + 4) < 1 && R.comeback.lenMs > R.half.lenMs, [(20 * Math.log10(P('comeback') / P('clack'))).toFixed(1) + ' dB', Math.round(R.comeback.lenMs), Math.round(R.half.lenMs)]);
  check('the room is there but stays well under the stone (15 to 45 dB down)', m.room < -15 && m.room > -45, m.room.toFixed(1));
  await ctx.close();
}

// ---------- the setting: sound is on or off ----------
{
  const { page, ctx } = await open(URL, { state: Object.assign({}, base, { kit: 'chime', pebbles: 6, sessions: 6 }) });
  const r = await page.evaluate(() => { const C = window.SmoloCore; return [C.fresh().kit, C.normalize({ kit: 'chime' }).kit, C.normalize({ sound: false }).sound, C.normalize({}).sound].join(); });
  check('a saved sound set is ignored; sounds off stays off; new is on', r === ',,false,true', r);
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 80);
  const row = async () => page.evaluate(() => { const b = document.querySelector('#you [data-a="sound"]'); return b.textContent.trim() + '|' + b.querySelector('.sw').getAttribute('aria-label'); });
  check('You, Settings: Sound is a switch, on', await row() === 'Sound|On', await row());
  await log(page);
  await page.locator('#you [data-a="sound"]').click(); await run(page, 100);
  check('a tap turns sounds off, plays nothing and opens no sheet', (await ls(page)).sound === false && await row() === 'Sound|Off' && (await log(page)).length === 0 && await page.locator('#scrim').isHidden());
  await page.locator('#nav button[data-tab="today"]').click(); await run(page, 80);
  await step(page, 'intensity', 1, 2);
  check('with sounds off a dial makes no sound', (await log(page)).length === 0);
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 80);
  await page.locator('#you [data-a="sound"]').click(); await run(page, 100);
  check('a second tap turns them back on', (await ls(page)).sound === true && await row() === 'Sound|On');
  await log(page);
  await page.locator('#nav button[data-tab="today"]').click(); await run(page, 80);
  await step(page, 'intensity', 1, 3);
  check('a save that held a sound set plays the stones: each dial notch is one notch', (await log(page)).join() === 'notch,notch,notch');
  await step(page, 'intensity', 1, 8);
  const l2 = await log(page);
  check('and the end stop is a thud, not a notch', /^(notch,)*stop(,stop)*$/.test(l2.join()) && l2.includes('stop'), l2);
  // silent places: Settings, a color, a toggle
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 200);
  await page.locator('#you [data-a="follow"]').click(); await run(page, 100);
  await page.locator('#you [data-a="follow"]').click(); await run(page, 100);
  await page.locator('#you [data-a="hue"]').click(); await run(page, 300);
  await page.locator('#scrim [data-hue="red"]').click(); await run(page, 200);
  check('Settings, a toggle and a color pick make no sound', (await log(page)).length === 0);
  await page.keyboard.press('Escape'); await run(page, 400);
  await page.locator('#you [data-a="reset"]').click(); await run(page, 150); await page.locator('#scrim [data-a="yes"]').click(); await run(page, 400);
  check('Reset my progress keeps sounds on', (await ls(page)).sound === true);
  await ctx.close();
}

// ---------- in a workout ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: base });
  await page.locator('#todayBtn').click(); await run(page, 200);
  await log(page);
  await page.locator('#session [data-a="start"]').click(); await run(page, 1000 + 3100);   // 0.29.1: Smolo goes into the body first, silently
  check('a timed move: three counts and a go', (await log(page)).join() === 'count,count,count,go');
  await run(page, 26500);
  check('while it runs only the halfway call sounds (0.29.1: two stones stepping up), until the last three seconds', (await log(page)).join() === 'half', await log(page));
  await run(page, 3600);
  check('then three counts and the set', (await log(page)).join() === 'count,count,count,set');
  const end = await playThrough(page);
  const during = await log(page);
  await page.locator('#session [data-a="feelsave"]').click(); await run(page, 600);
  check('the reward plays the clack of the pebble landing, once', end === 'feelsave' && (await log(page)).join() === 'clack');
  check('a whole workout plays only stones: count, go, rep, switch, set and the halfway call', during.length > 0 && during.every(n => ['count', 'go', 'rep', 'switch', 'set', 'half'].includes(n)), [...new Set(during)]);
  await ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
