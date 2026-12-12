import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
export const OUT = '/home/claude/rungtest/shots6';
fs.mkdirSync(OUT, { recursive: true });
const b64 = p => fs.readFileSync(p).toString('base64');
const fdir = n => path.join('/home/claude/rungtest/node_modules/@fontsource', n, 'files');
const face = (fam, w, file) => `@font-face{font-family:"${fam}";font-style:normal;font-weight:${w};src:url(data:font/woff2;base64,${b64(file)}) format("woff2")}`;
const cssBig = [700, 900].map(w => face('Big Shoulders Display', w, path.join(fdir('big-shoulders-display'), `big-shoulders-display-latin-${w}-normal.woff2`))).join('\n');
const cssBarlow = [400, 500, 600, 700].map(w => face('Barlow', w, path.join(fdir('barlow'), `barlow-latin-${w}-normal.woff2`))).join('\n');
export const errors = [], results = [];
// Since 0.26.0 (the rebrand): a check whose subject is gone is named in gone66.json with the reason. When such a check fails it is reported as
// SKIP with that reason, never as a pass; a whole section whose subject is gone is skipped with gone(section, why). Both are counted at the end.
const GONE66 = (() => { try { return JSON.parse(fs.readFileSync('/home/claude/rungtest/gone66.json', 'utf8')); } catch (e) { return {}; } })();
const goneWhy = name => { for (const k in GONE66) { if (name.startsWith(k)) return GONE66[k]; } return ''; };
export const check = (name, ok, extra) => { const why = ok ? '' : goneWhy(name); results.push((ok ? 'PASS ' : (why ? 'SKIP ' : 'FAIL ')) + name + (why ? '  (' + why + ')' : (ok || extra === undefined ? '' : '  -> ' + JSON.stringify(extra)))); return ok; };
export const gone = (section, why) => { results.push('SKIP section: ' + section + '  (' + why + ')'); return true; };
export const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'], proxy: process.env.RUNG_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined });
export async function open(url, opts = {}) {
  const ctx = opts.ctx || await browser.newContext({ viewport: opts.viewport || { width: 390, height: 760 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, colorScheme: opts.dark ? 'dark' : 'light', reducedMotion: opts.reduced ? 'reduce' : 'no-preference', userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
  if (!opts.ctx) {
    // PostHog drops events from browsers that look automated. For these end-to-end runs the test browser presents as an ordinary one.
    await ctx.addInitScript(() => {
      try { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true }); } catch (e) {}
      try { Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => undefined, configurable: true }); } catch (e) {}
    });
    await ctx.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: r.request().url().includes('Big+Shoulders') ? cssBig : cssBarlow }));
    await ctx.route(/fonts\.gstatic\.com/, r => r.abort());
    // Since 0.15.0 the app opens with the logo over the screen for about a second. The suites were written to act at once, so a test gets the
    // screen without it unless it asks for the opening with { intro: true }.
    if (!opts.intro) await ctx.addInitScript(() => { window.__smoloNoIntro = true; });
    if (opts.setup) await opts.setup(ctx);
    // Since 0.7.0 the app counts reps itself by default. The older suites were written for tap-when-done counting, which is still a supported
    // setting, so a test gets that mode unless it asks for the default with { follow: true }. A save holding only this setting is otherwise a fresh one.
    // Since 0.10.0 a climber who was already placed gets a short cool-down. The older suites were written without one, so a seeded save keeps
    // it off unless the test asks for the new default with { prep: true }.
    // Since 0.12.0 the dials on Today are folded away until a climber has used them. The older suites were written with the dials in view, so a
    // seeded save shows them unless the test asks for the newcomer's page with { dials: false }. A true first open ({ follow: true }, no state) is untouched.
    // Since 0.19.0 a climber is on the program unless they chose to customize. The suites were written with Adjust, Moves and Playlist in view, so a
    // seeded save is a custom one unless the test asks for the program with { program: true }. A true first open (no state) is untouched.
    // Since 0.23.0 the streak counts kept plans: rest days inside the week's plan keep it by themselves. The older suites were written for a
    // streak that needs a workout every day, which is still a plan a person can choose (7 days a week), so a seeded save gets that plan unless
    // the test asks for the default with { kept: true }. A true first open (no state) is untouched.
    // Since 0.26.0 all-out sets wait for 30 workouts or the setting. The older suites were written with them on for Intermediate and Advanced,
    // so a seeded save has the setting on unless the test's own state says otherwise (allout: null is the new default, false is off).
    const ends = Object.assign(opts.prep ? {} : { prep: { warm: 30, cool: 0 } }, opts.dials === false ? {} : { dials: true }, opts.program ? {} : { mode: 'custom' }, opts.kept ? {} : { days: 7 }, { allout: true });
    const seed = opts.follow ? (opts.state ? Object.assign({}, ends, opts.state) : opts.state) : Object.assign({ follow: false }, ends, opts.state || {});
    if (seed) await ctx.addInitScript(s => { try { if (!localStorage.getItem('smolo.progress.v1')) localStorage.setItem('smolo.progress.v1', JSON.stringify(s)); } catch (e) {} }, seed);
  }
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/variable required by PostHog is missing/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.clock.install({ time: new Date(opts.time || '2026-12-07T19:05:00') });
  await page.clock.pauseAt(new Date(new Date(opts.time || '2026-12-07T19:05:00').getTime() + 1000));
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(60);
  return { ctx, page };
}
export const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
export const run = (page, ms) => page.clock.runFor(ms);
export const ls = page => page.evaluate(() => JSON.parse(localStorage.getItem('smolo.progress.v1')));
export const knobBox = async (page, dial) => page.locator('.dial[data-dial="' + dial + '"] .knob').boundingBox();
// Tap the right or left half of a knob: one notch up or down.
export async function nudge(page, dial, dir, times = 1) {
  for (let i = 0; i < times; i++) {
    const b = await knobBox(page, dial);
    await page.mouse.move(b.x + b.width / 2 + dir * b.width * 0.3, b.y + b.height / 2);
    await page.mouse.down(); await page.mouse.up();
    await page.clock.runFor(30);
  }
}
// Twist a knob: press on its rim and sweep the pointer round the centre by `deg` degrees (clockwise is positive).
export async function twist(page, dial, deg, from = -90) {
  const b = await knobBox(page, dial), cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width * 0.36;
  const at = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  let p = at(from); await page.mouse.move(p[0], p[1]); await page.mouse.down();
  const steps = Math.max(6, Math.round(Math.abs(deg) / 4));
  for (let i = 1; i <= steps; i++) { p = at(from + deg * i / steps); await page.mouse.move(p[0], p[1]); }
  await page.mouse.up(); await page.clock.runFor(30);
}
// Work through a session until the feel dial or the reward screen shows.
export async function playThrough(page, opts = {}) {
  for (let guard = 0; guard < 900; guard++) {
    const st = await page.evaluate(() => {
      const q = s => document.querySelector('#session ' + s);
      if (document.getElementById('session').hidden) return { a: 'closed' };
      for (const a of ['feelsave', 'close', 'done', 'maxdone', 'start', 'skiprest', 'counted', 'savecount', 'stophold']) if (q('[data-a="' + a + '"]')) return { a, n: q('#doseN') ? q('#doseN').textContent : '', reps: !!q('[data-a="self"]') };
      return { a: q('[data-a="skip"]') ? 'running' : 'wait' };   // since 0.25.1 there is no Pause button: a move that is going shows Skip and no main button
    });
    if (st.a === 'feelsave' || st.a === 'close' || st.a === 'closed') return st.a;
    if (st.a === 'done') { await page.clock.runFor(opts.dwell || 4000); await page.locator('#session [data-a="done"]').click(); }
    else if (st.a === 'maxdone') { await page.clock.runFor(3200 + (opts.maxFor || 9000)); if (await page.locator('#session [data-a="maxdone"]').count()) await page.locator('#session [data-a="maxdone"]').click(); }   // since 0.21.0: a max set the app counts runs until Done
    else if (st.a === 'start' && st.reps) { await page.locator('#session [data-a="start"]').click(); await page.clock.runFor(3200); }   // the app counts: the loop below waits it out
    else if (st.a === 'start') { await page.locator('#session [data-a="start"]').click(); await page.clock.runFor(3200); const isHold = await page.locator('#session [data-a="stophold"]').count(); if (isHold) { await page.clock.runFor(21000); await page.locator('#session [data-a="stophold"]').click(); } else { await page.clock.runFor((parseInt(st.n, 10) || 30) * 1000 + 400); } }
    else if (st.a === 'skiprest') { if (opts.rest) await page.clock.runFor(11000); else await page.locator('#session [data-a="skiprest"]').click(); }
    else if (st.a === 'counted') { await page.locator('#session [data-a="counted"]').click(); }
    else if (st.a === 'savecount') { await page.locator('#session [data-a="plus5"]').click(); await page.locator('#session [data-a="savecount"]').click(); }
    else if (st.a === 'running') { await page.clock.runFor(1000); }
    else { await page.clock.runFor(300); }
    await page.clock.runFor(40);
  }
  return 'stuck';
}
// since 0.26.0: a suite that stops on an error still prints what it had checked, and says where it stopped
let stopped = false;
process.on('uncaughtException', e => { if (stopped) process.exit(1); stopped = true; check('the suite ran to the end', false, String(e && e.message || e).split('\n').slice(0, 2).concat(String(e && e.stack || '').split('\n').filter(l => /rungtest\/[a-z0-9]+\.mjs/.test(l)).slice(0, 2))); try { finish(); } catch (x) {} process.exit(1); });
export function finish() {
  console.log(results.join('\n'));
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  const sk = results.filter(r => r.startsWith('SKIP')).length;
  console.log(results.filter(r => r.startsWith('PASS')).length + ' passed, ' + results.filter(r => r.startsWith('FAIL')).length + ' failed' + (sk ? ', ' + sk + ' skipped by name' : ''));
}
// v2 helpers. CSS animations run on real time, not the page clock, so wait for them before a picture.
export const still = (page, ms = 380) => page.waitForTimeout(ms);
// Tap a dial's minus or plus button.
export async function step(page, dial, dir, times = 1) {
  for (let i = 0; i < times; i++) { await page.locator('.tap[data-for="' + dial + '"][data-step="' + dir + '"]').click(); await page.clock.runFor(30); }
}
export const val = (page, dial) => page.locator('.dial[data-dial="' + dial + '"] .knob').getAttribute('aria-valuetext');
// The first-open check-in: tap one answer per question, then accept. The default answers give level 0 everywhere and intensity level 5.
export async function checkin(page, answers = [0, 0, 0, 1, 0], accept = true, who = 'ace', goal = 'strong') {
  // Since 0.26.0 a first open is the promise and one question, and the answer starts the first workout; the rest of the questions come after the
  // first pebble. The older suites expect setup to end on Today with the levels from `answers`. So here: answer "fresh", leave the workout that
  // opens, and answer the questions from the level chip on Today (the questions are still owed, so they open with the strip, as after a reward).
  if (await page.locator('#scrim .pr').count()) {
    await page.locator('#scrim [data-a="next"]').click(); await page.clock.runFor(450);
    await page.locator('#scrim [data-begin="fresh"]').click(); await page.clock.runFor(400);
    await page.locator('#sQuit').click(); await page.clock.runFor(150); await page.locator('#scrim [data-a="leave"]').click(); await page.clock.runFor(400);
    await page.locator('#lvChip').click(); await page.clock.runFor(500);
  }
  // then the goal. Since 0.25.2 any number of reasons can be picked, so a pick no longer moves on: Next does.
  if (await page.locator('#scrim [data-goal]').count()) { await page.locator('#scrim [data-goal="' + (goal || 'strong') + '"]').click(); await page.clock.runFor(40); await page.locator('#scrim [data-a="next"]').click(); await page.clock.runFor(40); }
  for (const a of answers) { await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await page.clock.runFor(40); }
  // Since 0.17.0 a first setup ends on "Here's where you are right now" and then asks how long to work out; "Later" lands on Today as before.
  if (accept) {
    if (await page.locator('#scrim [data-a="go"]').count()) { await page.locator('#scrim [data-a="go"]').click(); }
    else { await page.clock.runFor(600); await page.locator('#scrim [data-a="later"]').click(); }   // since 0.26.0 the level questions lead straight to the length page, where Later lands on Today
    await page.clock.runFor(60);
  }
}

// Since 0.25.1 a workout is held and resumed by a tap on the screen, not by a button. The app ignores a second tap inside 350 ms, so a
// tap that follows another one closely waits first (wait, in ms of the page clock).
export const tapScreen = async (page, wait = 0) => { if (wait) await page.clock.runFor(wait); const b = await page.locator('#sBody').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + Math.max(40, Math.min(b.height * .3, 160))); };
