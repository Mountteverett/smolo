// Sounds (0.7.1): three sets of struck notes in one key. Every sound is drawn into a buffer by the app's own code and measured, since a test cannot listen.
import { browser, open, check, finish, run, ls, shot as rawShot, still, playThrough, errors, step } from './lib6.mjs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const base = { v: 2, placed: true, based: true, intensity: 1, pebbles: 0, streak: 0, sessions: 0, seenDials: true };
const log = page => page.evaluate(() => { const l = window.SmoloCore.sfxLog(), n = l.slice(); l.length = 0; return n; });

// ---------- what each sound is, measured ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const m = await page.evaluate(async () => {
    // the strike of a note and the room it rings in are made from noise; a fixed seed makes every run measure the same sound
    let z = 20261211; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647;
    const C = window.SmoloCore, sr = 44100, out = {};
    const goertzel = (x, f, n0, n1) => { const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = n0; i < n1; i++) { const s = x[i] + c * s1 - s2; s2 = s1; s1 = s; } return Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)); };
    for (const kit of Object.keys(C.KITS)) for (const name of ['count', 'go', 'rep', 'turn', 'switch', 'done', 'round', 'tick', 'stop']) {
      const x = await C.renderSfx(kit, name, null, 3);
      let peak = 0, at = 0, clip = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) { peak = a; at = i; } if (a >= .999) clip++; }
      const on = x.findIndex(v => Math.abs(v) > peak * .05); let end = 0; const fl = peak * Math.pow(10, -50 / 20); for (let i = x.length - 1; i >= 0; i--) if (Math.abs(x[i]) > fl) { end = i; break; }
      let first = 0; for (let i = 0; i < 8; i++) first = Math.max(first, Math.abs(x[i])); let tail = 0; for (let i = x.length - 2000; i < x.length; i++) tail = Math.max(tail, Math.abs(x[i]));
      let best = 0, bf = 0; for (let k = 0; k < 200; k++) { const f = 180 * Math.pow(2, k / 36), v = goertzel(x, f, on, Math.min(x.length, on + Math.floor(sr * .12))); if (v > best) { best = v; bf = f; } }
      out[kit + '.' + name] = { peak, peakMs: at / sr * 1000, onMs: on / sr * 1000, lenMs: end / sr * 1000, first, tail, clip, hz: bf };
    }
    // the room, measured against the note: the same sound with and without it
    const rms = (x, a, b) => { let e = 0; const i0 = Math.floor(sr * a), i1 = Math.floor(sr * b); for (let i = i0; i < i1; i++) e += x[i] * x[i]; return Math.sqrt(e / (i1 - i0)); };
    const room = {};
    for (const kit of Object.keys(C.KITS)) { const d = await C.renderSfx(kit, 'count', null, 2, 'dry'), f = await C.renderSfx(kit, 'count', null, 2, 'exact'); const w = Math.sqrt(Math.max(0, Math.pow(rms(f, .25, .45), 2) - Math.pow(rms(d, .25, .45), 2))); room[kit] = 20 * Math.log10(Math.max(w, 1e-9) / rms(d, .005, .105)); }
    return { out, room, kits: Object.keys(C.KITS).map(k => C.KITS[k].name), NOTE: C.NOTE, scale11: Array.from({ length: 11 }, (_, i) => C.noteAt(i, 11)), scale6: Array.from({ length: 6 }, (_, i) => C.noteAt(i, 6)) };
  });
  const R = m.out, all = Object.keys(R), mult = { marimba: 1, chime: 2, blocks: 2.4 };
  console.log('room, dB under the note: ' + Object.keys(m.room).map(k => k + ' ' + m.room[k].toFixed(1)).join(', '));
  check('three sets: Marimba, Chime, Blocks', m.kits.join() === 'Marimba,Chime,Blocks');
  check('no sound clips, and the loudest stays under 0.8 of full scale', all.every(k => R[k].clip === 0 && R[k].peak < .8), all.map(k => k + ' ' + R[k].peak.toFixed(2)).filter(s => parseFloat(s.split(' ')[1]) >= .8));
  check('every sound starts from silence and ends in silence (no clicks at the edges)', all.every(k => R[k].first < .001 && R[k].tail < .001), all.filter(k => !(R[k].first < .001 && R[k].tail < .001)));
  check('every sound begins within 8 ms of being asked for', all.every(k => R[k].onMs < 8), all.map(k => k + ' ' + R[k].onMs.toFixed(1)));
  const single = all.filter(k => /\.(count|go|rep)$/.test(k));
  check('a struck note keeps its strike: it peaks within 8 ms of starting', single.every(k => R[k].peakMs - R[k].onMs <= 8), single.map(k => k + ' ' + (R[k].peakMs - R[k].onMs).toFixed(1)));
  check('single notes are loud enough to hear: peaks from 0.25 to 0.65', single.every(k => R[k].peak >= .25 && R[k].peak <= .65), single.map(k => k + ' ' + R[k].peak.toFixed(2)));
  check('ticks are quieter than notes', ['marimba', 'chime', 'blocks'].every(k => R[k + '.tick'].peak < R[k + '.rep'].peak * .7 && R[k + '.turn'].peak < R[k + '.tick'].peak + .01));
  const want = { count: m.NOTE.Cs5, go: m.NOTE.A5, rep: m.NOTE.E5, turn: m.NOTE.A4, switch: m.NOTE.Fs5, tick: m.NOTE.E5 };
  const off = []; for (const k of all) { const [kit, name] = k.split('.'); if (!want[name]) continue; const f = want[name] * mult[kit]; if (Math.abs(R[k].hz - f) / f > .04) off.push(k + ' ' + Math.round(R[k].hz) + ' vs ' + Math.round(f)); }
  check('each sound is the note it is meant to be (C#, A, E, F# in the key of A; the chime an octave up, the blocks higher still)', off.length === 0, off);
  check('lengths: a rep under 0.7 s, a finish under 1.2 s, a block tick under 50 ms', ['marimba', 'chime', 'blocks'].every(k => R[k + '.rep'].lenMs < 700 && R[k + '.done'].lenMs < 1200) && R['blocks.tick'].lenMs < 50, all.map(k => k + ' ' + Math.round(R[k].lenMs)));
  check('the room is there but stays well under the note (15 to 40 dB down)', Object.keys(m.room).every(k => m.room[k] < -15 && m.room[k] > -40), m.room);
  const semis = a => a.map(f => Math.round(12 * Math.log2(f / 440)));
  check('an 11-stop dial plays the A major scale; a 6-stop dial plays five-note steps', semis(m.scale11).join() === '0,2,4,5,7,9,11,12,14,16,17' && semis(m.scale6).join() === '0,2,4,7,9,12', [semis(m.scale11), semis(m.scale6)]);
  await ctx.close();
}

// ---------- the setting ----------
{
  const { page, ctx } = await open(URL, { state: base });
  const r = await page.evaluate(() => { const C = window.SmoloCore; return [C.fresh().kit, C.normalize({ kit: 'chime' }).kit, C.normalize({ kit: 'kazoo' }).kit, C.normalize({ sound: false }).sound, C.normalize({}).sound].join(); });
  check('a new climber gets the marimba; a saved set is kept; an unknown one falls back; sounds off stays off', r === 'marimba,chime,marimba,false,true', r);
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 80);
  check('You tab: Sounds names the set', /Sounds\s*Marimba/.test(await page.locator('#you [data-a="sound"]').textContent()));
  await page.locator('#you [data-a="sound"]').click(); await run(page, 200);
  const g = await page.evaluate(() => [...document.querySelectorAll('#scrim [data-kit]')].map(b => b.dataset.kit + ':' + b.getAttribute('aria-pressed')).join(' '));
  check('it opens the Sounds sheet: three sets and Off, the current one marked', (await page.locator('#scrim').getAttribute('data-kind')) === 'sounds' && g === 'marimba:true chime:false blocks:false off:false', g);
  await shot(page, 'S01-sounds');
  await log(page);
  await page.locator('#scrim [data-kit="chime"]').click(); await run(page, 100);
  check('a tap picks a set, saves it and plays its sample', (await ls(page)).kit === 'chime' && (await ls(page)).sound === true && (await log(page)).join() === 'demo:chime' && await page.locator('#scrim [data-kit="chime"]').getAttribute('aria-pressed') === 'true' && await page.locator('#scrim [data-kit][aria-pressed="true"]').count() === 1);
  await page.locator('#scrim [data-kit="chime"]').click(); await run(page, 100);
  check('tapping the same set again plays the sample again', (await log(page)).join() === 'demo:chime');
  await page.locator('#scrim [data-kit="off"]').click(); await run(page, 100);
  check('Off turns sounds off and plays nothing', (await ls(page)).sound === false && (await ls(page)).kit === 'chime' && (await log(page)).length === 0 && /Sounds\s*Off/.test(await page.locator('#you [data-a="sound"]').textContent()));
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 400);
  await page.locator('#nav button[data-tab="today"]').click(); await run(page, 80);
  await step(page, 'intensity', 1, 2);
  check('with sounds off a dial makes no sound', (await log(page)).length === 0);
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 80);
  await page.locator('#you [data-a="sound"]').click(); await run(page, 200);
  await page.locator('#scrim [data-kit="blocks"]').click(); await run(page, 100); await page.keyboard.press('Escape'); await run(page, 400);
  check('picking a set turns sounds back on', (await ls(page)).sound === true && (await ls(page)).kit === 'blocks' && /Sounds\s*Blocks/.test(await page.locator('#you [data-a="sound"]').textContent()));
  await log(page);
  await page.locator('#nav button[data-tab="today"]').click(); await run(page, 80);
  await step(page, 'intensity', 1, 3);
  check('each dial notch is one tick', (await log(page)).join() === 'tick,tick,tick');
  await step(page, 'intensity', 1, 8);
  const l2 = await log(page);
  check('and the end stop is a thud, not a tick (level 10 to 11 is the last tick; seven more presses hit the stop)', l2.join() === 'tick,stop,stop,stop,stop,stop,stop,stop', l2);
  await page.locator('#nav button[data-tab="you"]').click(); await run(page, 80);
  await page.locator('#you [data-a="reset"]').click(); await run(page, 150); await page.locator('#scrim [data-a="yes"]').click(); await run(page, 400);
  check('Reset my progress keeps the chosen sounds', (await ls(page)).kit === 'blocks' && (await ls(page)).sound === true);
  await ctx.close();
}

// ---------- in a workout ----------
{
  const { page, ctx } = await open(URL, { follow: true, state: base });
  await page.locator('#todayBtn').click(); await run(page, 200);
  await log(page);
  await page.locator('#session [data-a="start"]').click(); await run(page, 3100);
  check('a timed move: three counts and a go', (await log(page)).join() === 'count,count,count,go');
  await run(page, 26500);
  check('nothing sounds while it runs, until the last three seconds', (await log(page)).length === 0);
  await run(page, 3600);
  check('then three counts and the finish', (await log(page)).join() === 'count,count,count,done');
  const end = await playThrough(page);
  await log(page);
  await page.locator('#session [data-a="feelsave"]').click(); await run(page, 600);
  check('the reward plays the clack of the pebble landing, once', end === 'feelsave' && (await log(page)).join() === 'clack');
  await ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
await browser.close();
