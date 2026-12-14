import { APP_URL } from './where.mjs';
// The spoken calls (claude/smolo-voice-lines.md). The suite builds its own copy of the app carrying voice A; the build to publish carries none
// until Everett picks the voice. The recordings are kept out of git, so without them this suite says so and checks only the silent build.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { browser, open, run, check, errors, finish } from './lib6.mjs';
const here = fileURLToPath(new URL('.', import.meta.url)), app = here + '../app/', out = here + 'out/voiced/';
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', lv: L(1), tapHints: 9 };
const real = async (page, ms) => { for (let t = 0; t < ms; t += 250) { await run(page, 250); await page.waitForTimeout(250); } };   // the app's clock and the sound clock in step
try {
  // ---------- the build to publish carries no voice, and nothing about the voice makes a sound ----------
  { const { ctx, page } = await open(APP_URL, { kept: true, follow: true, program: true, dials: false, state: base });
    const m = await page.evaluate(() => ({ v: window.SmoloCore.voice(), clips: /"clips":\{/.test(document.documentElement.outerHTML) }));
    check('the build without --voice carries no recordings and no voice', m.v === null && !m.clips, m);
    await ctx.close(); }

  if (!existsSync(app + 'voice/a/05-halfway.m4a')) { check('voice A: recordings not on this machine (they are kept out of git), so the voiced checks did not run', true); }
  else {
    execFileSync('node', ['build.mjs', '--target=artifact', '--voice=a', '--out=' + out], { cwd: app, stdio: 'pipe' });
    const URL = 'file://' + out + 'index.html';
    // ---------- a workout with voice A ----------
    const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 300); await page.waitForTimeout(600);
    const v = await page.evaluate(() => window.SmoloCore.voice());
    check('voice A carries all 24 lines and every one decodes', v && v.v === 'a' && v.lines.length === 24 && v.ready.length === 24, v && { lines: v.lines.length, ready: v.ready.length });
    // one long hold, then a counted move: the count-in, Go, halfway, ten and five seconds, the rest, then the last move and Done
    await page.evaluate(() => { const s = window.SmoloCore.session(), C = window.SmoloCore; s.steps.splice(0, s.steps.length, Object.assign({}, s.steps[0], { id: 'wallsit', mv: C.MOVES.wallsit, kind: 'time', amt: 30, part: null, round: 0, sides: false, max: false }), Object.assign({}, s.steps[0], { id: 'squat', mv: C.MOVES.squat, kind: 'reps', amt: 4, part: null, round: 0, sides: false, max: false })); s.plan.rest = 8; });
    await page.locator('#sActions [data-a="start"]').click().catch(() => {});
    await real(page, 1500 + 3000 + 31000 + 2500 + 9000 + 3000 + 12000);
    const r = await page.evaluate(() => window.SmoloCore.voice().log);
    const lines = r.filter(x => !/^s:/.test(x[0])), stones = r.filter(x => /^s:/.test(x[0])), said = lines.map(x => x[0]);
    const order = ['three', 'two', 'one', 'go', 'halfway', 'ten-seconds', 'five-seconds', 'rest', 'last-move', 'three', 'two', 'one', 'go', 'done'];
    let at = 0; const inOrder = order.every(k => { const i = said.indexOf(k, at); if (i < 0) return false; at = i + 1; return true; });
    check('the calls play where their words show: 3, 2, 1, Go; Halfway; Ten seconds; Five seconds; Rest, then Last move; the count-in again; Done', inOrder, said);
    const overlap = lines.some((a, i) => lines.some((b, j) => i < j && a[1] < b[2] - .001 && b[1] < a[2] - .001));
    check('never two lines at once', !overlap, lines.map(x => [x[0], x[1].toFixed(2), x[2].toFixed(2)]));
    const over = stones.filter(s => lines.some(l => s[1] > l[1] + .001 && s[1] < l[2] - .001));
    check('a stone sound never plays over a line: the voice takes the count, Go and halfway stones, and the rest wait or cut it short', over.length === 0, over);
    const restA = lines.find(x => x[0] === 'rest'), next = lines.find(x => x[0] === 'last-move');
    check('the line after "Rest." waits for it to finish', restA && next && next[1] >= restA[2], [restA, next, await page.evaluate(() => window.SmoloCore.said().slice(-12))]);
    await ctx.close();

    // ---------- Sound off: silent. Cheers off: the cheers are not spoken, the count and Go still are ----------
    for (const [k, st] of [['sound', { sound: false }], ['cheer', { cheer: false }]]) {
      const o = await open(URL, { kept: true, follow: true, program: true, dials: false, state: Object.assign({}, base, st) });
      await run(o.page, 400); await o.page.locator('#todayBtn').click(); await run(o.page, 300); await o.page.waitForTimeout(600);
      await o.page.evaluate(() => { const s = window.SmoloCore.session(), C = window.SmoloCore; s.steps.splice(0, s.steps.length, Object.assign({}, s.steps[0], { id: 'wallsit', mv: C.MOVES.wallsit, kind: 'time', amt: 20, part: null, round: 0, sides: false, max: false })); });
      await o.page.locator('#sActions [data-a="start"]').click().catch(() => {});
      await real(o.page, 1500 + 3000 + 12000);
      const log = await o.page.evaluate(() => window.SmoloCore.sfxLog().filter(x => /^v:/.test(x)));
      if (k === 'sound') check('with Sound off nothing is spoken', log.length === 0, log);
      else check('with Cheers off "Halfway" is not spoken; the count-in and Go are', log.indexOf('v:halfway') < 0 && log.indexOf('v:go') > -1 && log.indexOf('v:three') > -1, log);
      await o.ctx.close();
    }
  }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the voice suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
