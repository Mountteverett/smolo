// The web build with usage analytics: the real PostHog SDK runs in the page, but everything it would send is caught here instead of reaching the project.
import http from 'node:http';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { browser, open, shot as rawShot, run, ls, nudge, playThrough, check, finish, errors, still, step, checkin, tapScreen } from './lib6.mjs';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const html = () => fs.readFileSync('/home/claude/rung-web/dist/index.html');
const server = http.createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html()); }).listen(0);
const PORT = server.address().port, PAGE = 'http://localhost:' + PORT + '/';
function decode(req) {
  const buf = req.postDataBuffer(); if (!buf) return [];
  let txt;
  try { txt = zlib.gunzipSync(buf).toString('utf8'); } catch (e) { txt = buf.toString('utf8'); }
  if (/^data=/.test(txt)) { try { txt = Buffer.from(decodeURIComponent(txt.slice(5)), 'base64').toString('utf8'); } catch (e) {} }
  try { const j = JSON.parse(txt); return Array.isArray(j) ? j : (j.batch || [j]); } catch (e) { return [{ event: '(undecoded)', raw: txt.slice(0, 80) }]; }
}
async function session(opts = {}) {
  const log = { events: [], hosts: [], other: [] };
  const o = await open(PAGE + (opts.query || ''), Object.assign({}, opts, {
    ctx: opts.ctx,
    setup: async ctx => {
      if (opts.before) await opts.before(ctx);
      await ctx.route(/posthog\.com/, async route => {
        const req = route.request(), u = new URL(req.url());
        log.hosts.push(u.host + u.pathname);
        if (u.host === 'us-assets.i.posthog.com') { return route.continue(); }
        if (/^\/(e|i\/v0\/e|batch|capture)\/?$/.test(u.pathname)) { decode(req).forEach(e => log.events.push(e)); return route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' }); }
        if (/^\/flags/.test(u.pathname) || /^\/decide/.test(u.pathname)) { return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ featureFlags: {}, featureFlagPayloads: {}, errorsWhileComputingFlags: false, sessionRecording: false }) }); }
        log.other.push(req.method() + ' ' + u.host + u.pathname);
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      });
    }
  }));
  return Object.assign(o, { log });
}
const settle = async page => { for (let i = 0; i < 8; i++) { await run(page, 1000); await new Promise(r => setTimeout(r, 120)); } };
const names = log => log.events.map(e => e.event);
const last = (log, name) => log.events.filter(e => e.event === name).pop();
const tester = page => page.evaluate(() => JSON.parse(localStorage.getItem('rung.tester.v1')));
const kind = page => page.locator('#scrim').getAttribute('data-kind');
const chip = (page, dial, i) => page.locator('.tap[data-for="' + dial + '"][data-set="' + i + '"]');
const esc = async page => { await page.keyboard.press('Escape'); await run(page, 400); };


// ---------- 0.7.0: what the tracked build reports about climbers and counting ----------
{
  const { ctx, page, log } = await session({ follow: true });
  await new Promise(r => setTimeout(r, 400)); await run(page, 1500);
  await page.locator('#tname').fill('Sam');
  await page.locator('[data-a="join"]').click();
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  check('first open on the tracked build starts with the climbers', await kind(page) === 'placement' && await page.locator('#scrim .charcard').count() === 6);
  await page.locator('#scrim .charcard[data-c="rio"]').click(); await settle(page);
  await page.locator('#scrim [data-goal="strong"]').click(); await run(page, 60); await page.locator('#scrim [data-a="next"]').click(); await run(page, 60); await settle(page);
  let cc = last(log, 'character_chosen');
  check('character_chosen from the check-in', cc && cc.properties.character === 'rio' && cc.properties.was === 'ace' && cc.properties.source === 'checkin' && cc.properties.first_time === true, cc && cc.properties);
  for (const a of [1, 1, 1, 1, 0]) { await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await run(page, 40); }
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 40); await page.locator('#scrim [data-a="later"]').click(); await settle(page);
  const pc = last(log, 'placement_chosen');
  check('placement_chosen names the climber', pc && pc.properties.character === 'rio' && pc.properties.level === 'beginner', pc && pc.properties);
  const sets = () => Object.assign({}, ...log.events.filter(e => e.event === '$set').map(e => e.$set || (e.properties && e.properties.$set) || {}));
  check('the person carries the climber, who counts, and the pace', sets().character === 'rio' && sets().counting === 'app' && sets().pace === 1, sets());
  await page.locator('#todayBtn').click(); await run(page, 200); await settle(page);
  const ws = last(log, 'workout_started');
  check('workout_started says the app is counting', ws && ws.properties.counting === 'app', ws && ws.properties);
  await page.locator('#session [data-a="skip"]').click(); await run(page, 100);
  await run(page, 10100);   // the rest runs out; move 2 starts itself
  await page.locator('#session [data-a="slower"]').click(); await run(page, 50); await settle(page);
  const pch = last(log, 'pace_changed');
  check('pace_changed', pch && pch.properties.pace === 1.1 && pch.properties.seconds_per_rep === 2.9 && typeof pch.properties.move === 'string', pch && pch.properties);
  await tapScreen(page); await run(page, 50); await settle(page);
  const wp = last(log, 'workout_paused');
  check('workout_paused, by a tap on the screen since 0.25.1', wp && wp.properties.reason === 'tap' && wp.properties.phase === 'move' && wp.properties.move_index === 2 && wp.properties.rung === 1, wp && wp.properties);
  await tapScreen(page, 400); await run(page, 50);
  for (let i = 0; i < 60; i++) { if (await page.locator('#session [data-a="skiprest"]').count()) break; await run(page, 1000); }
  await settle(page);
  let mf = log.events.filter(e => e.event === 'move_finished');
  check('move_finished says who counted', mf.length === 2 && mf[0].properties.result === 'skipped' && mf[0].properties.counted_by === null && mf[1].properties.result === 'done' && mf[1].properties.counted_by === 'app' && mf[1].properties.move_kind === 'reps' && mf[1].properties.seconds_on_move >= 20, mf.map(e => [e.properties.move, e.properties.result, e.properties.counted_by, e.properties.seconds_on_move]));
  for (let i = 0; i < 30; i++) { if (await page.locator('#session [data-a="stop"]').count() && await page.locator('#session #paceTxt').count()) break; await run(page, 1000); }
  await tapScreen(page); await run(page, 50);
  await page.locator('#session [data-a="self"]').click(); await run(page, 80); await settle(page);
  const cs = last(log, 'counting_set');
  check('counting_set when the climber takes over', cs && cs.properties.mode === 'self' && cs.properties.source === 'move_screen' && sets().counting === 'self', cs && cs.properties);
  await run(page, 4000); await page.locator('#session [data-a="done"]').click(); await settle(page);
  mf = log.events.filter(e => e.event === 'move_finished');
  check('a move the climber counted is marked so', mf.length === 3 && mf[2].properties.counted_by === 'self' && mf[2].properties.result === 'done', mf.map(e => [e.properties.move, e.properties.result, e.properties.counted_by]));
  await page.locator('#sQuit').click(); await run(page, 80); await page.locator('#scrim [data-a="leave"]').click(); await settle(page);
  check('pausing behind the Leave sheet is reported with its reason', log.events.filter(e => e.event === 'workout_paused').map(e => e.properties.reason + '/' + e.properties.phase).join() === 'tap/move,tap/move,leave_sheet/rest', log.events.filter(e => e.event === 'workout_paused').map(e => e.properties.reason + '/' + e.properties.phase));
  await page.locator('#buddy').click(); await run(page, 200); await page.locator('#tab-you [data-a="chars"]').click(); await run(page, 200); await settle(page);
  const co = last(log, 'characters_opened');
  check('characters_opened from the You page, which the head in the top bar opens', co && co.properties.source === 'you', co && co.properties);
  await page.locator('#scrim .charcard[data-c="bolt"]').click(); await run(page, 60); await page.locator('#scrim .charcard[data-c="bolt"]').click(); await settle(page);
  cc = log.events.filter(e => e.event === 'character_chosen');
  check('a swap is reported once, with where it came from', cc.length === 2 && cc[1].properties.character === 'bolt' && cc[1].properties.was === 'rio' && cc[1].properties.source === 'you' && cc[1].properties.first_time === false && sets().character === 'bolt', cc.map(e => e.properties));
  await page.locator('#scrim [data-a="x"]').click(); await run(page, 400);
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 80); await page.locator('#you [data-a="follow"]').click(); await settle(page);
  check('counting_set from the You tab', last(log, 'counting_set').properties.mode === 'app' && last(log, 'counting_set').properties.source === 'you' && sets().counting === 'app', last(log, 'counting_set').properties);
  check('nothing else was sent to PostHog', log.other.length === 0, log.other);
  await ctx.close();
}

// ---------- 0.8.0: what the tracked build reports about circuits ----------
{
  const { ctx, page, log } = await session({ follow: true, state: { prep: { warm: 30, cool: 0 } } });
  await new Promise(r => setTimeout(r, 400)); await run(page, 1500);
  await page.locator('[data-a="join"]').click();
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  await page.locator('#scrim .charcard[data-c="ace"]').click(); await run(page, 60);
  await page.locator('#scrim [data-goal="strong"]').click(); await run(page, 60); await page.locator('#scrim [data-a="next"]').click(); await run(page, 60); 
  for (const a of [0, 0, 0, 1, 0]) { await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await run(page, 40); }
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 40); await page.locator('#scrim [data-a="later"]').click(); await settle(page);
  await step(page, 'time', 1); await run(page, 600); await settle(page);
  const ds = last(log, 'dial_set');
  check('dial_set for the time dial', ds && ds.properties.dial === 'time' && ds.properties.value === 5 && ds.properties.previous === 0, ds && ds.properties);
  await page.locator('#todayBtn').click(); await run(page, 200); await settle(page);
  const ws = last(log, 'workout_started');
  check('workout_started carries the rounds', ws && ws.properties.rounds === 2 && ws.properties.moves_per_round === 4 && ws.properties.mix === 'coach_rounds' && ws.properties.moves_total === 9 && ws.properties.planned_minutes === 5, ws && ws.properties);
  await page.locator('#session [data-a="skip"]').click(); await run(page, 100);
  for (let i = 0; i < 200; i++) { if ((await page.locator('#sCount').textContent()) === 'Checkpoint') break; await run(page, 1000); }
  await settle(page);
  const rc = last(log, 'round_completed');
  check('round_completed at the checkpoint', rc && rc.properties.round === 1 && rc.properties.rounds === 2 && rc.properties.moves_done_in_round === 4 && rc.properties.seconds > 60 && log.events.filter(e => e.event === 'round_completed').length === 1, rc && rc.properties);
  await page.locator('#session [data-a="finish"]').click(); await run(page, 200);
  await page.locator('#session [data-a="feelsave"]').click(); await settle(page);
  const wc = last(log, 'workout_completed');
  check('workout_completed says it ended early, with the rounds kept', wc && wc.properties.rounds_done === 1 && wc.properties.rounds === 2 && wc.properties.ended_early === true && wc.properties.ended_from === 'checkpoint' && wc.properties.moves_done === 4 && wc.properties.moves_skipped === 5 && wc.properties.rungs_climbed === 1, wc && wc.properties);
  check('nothing else was sent to PostHog (circuits)', log.other.length === 0, log.other);
  await ctx.close();
}
// ---------- 0.9.0: default rounds, light days and music ----------
{
  const { ctx, page, log } = await session({ follow: true, state: { prep: { warm: 30, cool: 0 } }, before: c => c.route(/open\.spotify\.com|music\.apple\.com/, r => r.fulfill({ contentType: 'text/html', body: '<title>music app stand-in</title>ok' })) });
  await new Promise(r => setTimeout(r, 400)); await run(page, 1500);
  await page.locator('[data-a="join"]').click();
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  await page.locator('#scrim .charcard[data-c="ace"]').click(); await run(page, 60);
  await page.locator('#scrim [data-goal="strong"]').click(); await run(page, 60); await page.locator('#scrim [data-a="next"]').click(); await run(page, 60); 
  for (const a of [2, 2, 2, 2, 0]) { await page.locator('#scrim .opt[data-v="' + a + '"]').click(); await run(page, 40); }
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 40); await page.locator('#scrim [data-a="later"]').click(); await settle(page);
  await page.locator('#musicBtn').click(); await run(page, 200); await settle(page);
  const mo = last(log, 'music_opened');
  check('music_opened says the mood and why', mo && mo.properties.mood === 'upbeat' && mo.properties.reason === 'default' && mo.properties.rounds === 2 && mo.properties.saved_service === 'none' && mo.properties.source === 'today' && mo.properties.light_day === false, mo && mo.properties);
  await page.locator('#scrim .mood[data-mood="allout"]').click(); await run(page, 100); await settle(page);
  const mp = last(log, 'music_mood_picked');
  check('music_mood_picked when another mood is chosen', mp && mp.properties.mood === 'allout' && mp.properties.coach_mood === 'upbeat', mp && mp.properties);
  const [pop] = await Promise.all([ctx.waitForEvent('page'), page.locator('#scrim a[data-svc="spotify"]').click()]);
  await pop.waitForLoadState(); await pop.close(); await run(page, 800); await settle(page);
  const ml = last(log, 'music_link_opened'), sets = log.events.filter(e => e.event === '$set' && e.$set && e.$set.music_service).pop() || log.events.filter(e => e.properties && e.properties.$set && e.properties.$set.music_service).pop();
  check('music_link_opened names the app, the mood and the playlist', ml && ml.properties.service === 'spotify' && ml.properties.mood === 'allout' && ml.properties.coach_mood === 'upbeat' && ml.properties.matched === false && ml.properties.playlist === 'Beast Mode', ml && ml.properties);
  check('the person is marked with the music app', !!sets && ((sets.$set || sets.properties.$set).music_service === 'spotify'), sets && (sets.$set || sets.properties.$set));
  await page.locator('#todayBtn').click(); await run(page, 200); await settle(page);
  const ws = last(log, 'workout_started');
  check('workout_started: the coach’s 2 rounds at Intermediate, not a light day', ws && ws.properties.rounds === 2 && ws.properties.moves_per_round === 4 && ws.properties.mix === 'coach' && ws.properties.moves_total === 9 && ws.properties.light_day === false && ws.properties.level === 2, ws && ws.properties);
  const end = await playThrough(page);
  if (end === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await settle(page); }
  const wc = last(log, 'workout_completed');
  check('workout_completed: both rounds', wc && wc.properties.rounds_done === 2 && wc.properties.ended_early === false && wc.properties.light_day === false, wc && wc.properties);
  await page.locator('#session [data-a="next"]').click(); await run(page, 300); await settle(page);
  const ws2 = log.events.filter(e => e.event === 'workout_started').pop();
  check('the next rung the same day starts as a light day: one round', ws2 && ws2 !== ws && ws2.properties.rung === 2 && ws2.properties.rounds === 1 && ws2.properties.light_day === true && ws2.properties.moves_total === 5, ws2 && ws2.properties);
  check('nothing else was sent to PostHog (0.9.0)', log.other.length === 0, log.other);
  await ctx.close();
}
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
finish();
server.close();
await browser.close();
