import { WEB_FILE } from './where.mjs';
// The web build with usage analytics: the real PostHog SDK runs in the page, but everything it would send is caught here instead of reaching the project.
import http from 'node:http';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { browser, open, shot as rawShot, run, ls, nudge, playThrough, check, finish, errors, still, step, checkin } from './lib6.mjs';
const shot = async (page, n) => { await still(page); await rawShot(page, n); };
const html = () => fs.readFileSync(WEB_FILE);
const VER = /APP_VERSION='([^']+)'/.exec(html().toString())[1];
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
const tester = page => page.evaluate(() => JSON.parse(localStorage.getItem('smolo.tester.v1')));
const kind = page => page.locator('#scrim').getAttribute('data-kind');
const chip = (page, dial, i) => page.locator('.tap[data-for="' + dial + '"][data-set="' + i + '"]');
const esc = async page => { await page.keyboard.press('Escape'); await run(page, 400); };

// ---------- consent first, then events ----------
{
  const { ctx, page, log } = await session();
  await new Promise(r => setTimeout(r, 400)); await run(page, 1500);
  check('welcome sheet shows first on the tracked build', await kind(page) === 'welcome');
  check('nothing is fetched from or sent to PostHog before the tester agrees', log.hosts.length === 0, log.hosts);
  await shot(page, 'b01-welcome');
  await page.keyboard.press('Escape'); await page.mouse.click(10, 10); await run(page, 50);
  check('welcome sheet cannot be dismissed without choosing', await kind(page) === 'welcome');
  await page.locator('#tname').fill('Sam');
  await page.locator('[data-a="join"]').click();
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  const t = await tester(page);
  check('tester record saved with a random id and the name', t && t.share === true && t.joined === true && t.name === 'Sam' && /^[0-9a-f-]{36}$/.test(t.id), t);
  check('SDK loaded from PostHog after agreeing', log.hosts.some(h => /us-assets\.i\.posthog\.com\/static\/array/.test(h)), log.hosts.slice(0, 6));
  const ev = names(log);
  check('first events arrive: identify, tester_joined, app_opened, pageview', ['$identify', 'tester_joined', 'app_opened', '$pageview'].every(n => ev.indexOf(n) > -1), ev);
  const joined = last(log, 'tester_joined'), pv = last(log, '$pageview'), idf = last(log, '$identify');
  check('events carry the tester id, not an anonymous one', joined && joined.properties.distinct_id === t.id && pv.properties.distinct_id === t.id, joined && joined.properties.distinct_id);
  check('0.30.2: the first name stays on the phone: no event or person property carries it, only has_name', idf && !(idf.$set && 'name' in idf.$set) && !('name' in joined.properties) && joined.properties.has_name === true, idf && idf.$set);
  check('version rides on every event', joined.properties.app_version === VER && joined.properties.app_build === 'web_test' && pv.properties.app_version === VER, joined.properties.app_version);
  check('first open is counted', last(log, 'app_opened').properties.trigger === 'first_open' && last(log, 'app_opened').properties.workouts_total === 0);
  check('placement follows the welcome sheet', await kind(page) === 'placement');
  await checkin(page); await settle(page);
  check('placement_chosen', last(log, 'placement_chosen') && last(log, 'placement_chosen').properties.level === 'starter' && last(log, 'placement_chosen').properties.intensity_level === 5 && last(log, 'placement_chosen').properties.push_ups === 0 && last(log, 'placement_chosen').properties.activity === 1 && last(log, 'checkin_opened').properties.first_time === true, last(log, 'placement_chosen'));
  // the dials
  await page.locator('.tile[data-open="gear"]').click(); await run(page, 200);
  await chip(page, 'gear', 1).click(); await run(page, 300);
  check('dial_set waits for the dial to settle', !last(log, 'dial_set'));
  await esc(page);
  await step(page, 'time', 1, 2); await run(page, 400);
  await settle(page);
  const ds = log.events.filter(e => e.event === 'dial_set').map(e => e.properties.dial + ':' + e.properties.previous + '>' + e.properties.value).sort();
  check('tune_opened and dial_set', last(log, 'tune_opened').properties.first_time === true && last(log, 'tune_opened').properties.source === 'tile_gear' && ds.join() === 'gear:none>db,time:0>10', ds);
  await page.locator('#mixBtn').click(); await run(page, 200);
  await page.locator('#tStart').click(); await run(page, 200); await settle(page);
  const ws = last(log, 'workout_started');
  check('moves_viewed, and workout_started describes the mix', last(log, 'moves_viewed').properties.pebble === 1 && ws && ws.properties.source === 'moves' && ws.properties.mix === 'custom' && ws.properties.equipment === 'db' && ws.properties.minutes_setting === 10 && ws.properties.pebble === 1 && ws.properties.stack === 0 && ws.properties.moves_total > 8 && ws.properties.intensity_level === 5, ws && ws.properties);
  await page.locator('#session [data-a="skip"]').click(); await run(page, 700);   // 0.29.1: Smolo out of the body first
  await page.locator('#session [data-a="skiprest"]').click(); await run(page, 7000);
  await page.locator('#session [data-a="done"]').click(); await settle(page);
  const mf = log.events.filter(e => e.event === 'move_finished');
  check('move_finished for each move, with result and time on the move', mf.length === 2 && mf[0].properties.result === 'skipped' && mf[0].properties.move_index === 1 && mf[1].properties.result === 'done' && mf[1].properties.seconds_on_move >= 7 && typeof mf[1].properties.move === 'string', mf.map(e => e.properties.move + '/' + e.properties.result + '/' + e.properties.seconds_on_move));
  check('a workout in progress is noted on the device', await page.evaluate(() => !!localStorage.getItem('smolo.workout.v1')));
  await page.locator('#sQuit').click(); await run(page, 50); await page.locator('[data-a="leave"]').click(); await settle(page);
  const ab = last(log, 'workout_abandoned');
  check('workout_abandoned when leaving early', ab && ab.properties.reason === 'left_early' && ab.properties.moves_done === 1 && ab.properties.move_index === 3 && ab.properties.phase === 'rest', ab && ab.properties);
  check('note cleared after leaving, and you are back on Today', await page.evaluate(() => !localStorage.getItem('smolo.workout.v1')) && !(await page.locator('#tab-today').isHidden()));
  await page.locator('#todayBtn').click(); await run(page, 200);
  check('Start on Today is counted as its own source', last(log, 'workout_started') && (await settle(page), last(log, 'workout_started').properties.source === 'start_button'));
  await page.locator('#session [data-a="skip"]').click(); await run(page, 12000); await settle(page);
  const n0 = log.events.length, stopAt = await page.evaluate(() => JSON.parse(localStorage.getItem('smolo.workout.v1')).at), leftAt = await page.evaluate(() => Date.now());
  await page.reload(); await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  const after = log.events.slice(n0), cut = after.filter(e => e.event === 'workout_abandoned').pop();
  check('no welcome sheet on the way back', await page.locator('#scrim').isHidden());
  check('a workout cut off by closing the app is counted on the next open', cut && cut.properties.reason === 'app_closed' && cut.properties.moves_done === 0 && cut.properties.move_index === 2 && typeof cut.properties.minutes_until_reopen === 'number', cut && cut.properties);
  check('it is dated when it stopped, not when it was reported', cut && cut.timestamp && new Date(cut.timestamp).getTime() >= stopAt && new Date(cut.timestamp).getTime() <= leftAt + 1000, cut && [cut.timestamp, new Date(stopAt).toISOString(), new Date(leftAt).toISOString()]);
  check('returning open is counted with the same tester id', after.some(e => e.event === 'app_opened' && e.properties.trigger === 'load' && e.properties.distinct_id === t.id));
  // back to the coach's pick with one tap, then finish that short workout
  await page.locator('#mixReset').click(); await run(page, 100); await settle(page);
  check('mix_reset', last(log, 'mix_reset') && last(log, 'mix_reset').properties.pebble === 1 && (await ls(page)).tune.mins === 0 && (await ls(page)).tune.gear === 'none');
  await page.locator('#todayBtn').click(); await run(page, 200);
  const end = await playThrough(page);
  await nudge(page, 'feel', -1); await page.locator('#session [data-a="feelsave"]').click(); await run(page, 900); await settle(page);
  const wc = last(log, 'workout_completed');
  check('workout_completed with the feel answer', end === 'feelsave' && wc && wc.properties.feel === 'easy' && wc.properties.mix === 'pick' && wc.properties.moves_done === 5 && wc.properties.moves_total === 5 && !('xp_earned' in wc.properties) && wc.properties.pebbles_dropped === 1 && wc.properties.planned_minutes === 3 && wc.properties.streak_after === 1 && wc.properties.intensity_level_after === 6 && wc.properties.day_number === 1, wc && wc.properties);
  const sets = log.events.filter(e => e.event === '$set').map(e => e.$set || (e.properties && e.properties.$set) || {});
  check('person properties follow progress', sets.some(x => x.workouts_total === 1 && x.pebbles_dropped === 1 && x.current_streak === 1 && x.equipment === 'none'), sets.slice(-2));
  await page.locator('#session [data-a="close"]').click(); await run(page, 100);
  await page.locator('#nav [data-tab="you"]').click(); await run(page, 100); await settle(page);
  await shot(page, 'b02-you-sharing-on');
  check('tab_viewed, and the You tab says plainly that activity is shared', last(log, 'tab_viewed').properties.tab === 'you' && /shared with the maker of Smolo/.test(await page.locator('#you').textContent()), names(log).slice(-4));
  await page.evaluate(() => { const err = new Error('smolo test error'); window.dispatchEvent(new ErrorEvent('error', { error: err, message: err.message, filename: location.href, lineno: 1, colno: 1 })); }); await run(page, 50); await settle(page);
  const ex = last(log, '$exception');
  check('errors are captured', !!ex && JSON.stringify(ex.properties).indexOf('smolo test error') > -1, ex && Object.keys(ex.properties).slice(0, 8));
  // sharing off
  await page.locator('#you [data-a="usage"]').click(); await run(page, 100); await settle(page);
  const n1 = log.events.length;
  check('sharing off: setting flips and the copy-my-numbers block returns', (await tester(page)).share === false && /Copy my numbers/.test(await page.locator('#you').textContent()) && (await page.locator('#you [data-a="usage"] .sw').getAttribute('aria-label')) === 'Off');
  await page.locator('#nav [data-tab="stats"]').click(); await page.locator('#nav [data-tab="trail"]').click(); await page.locator('#nav [data-tab="today"]').click(); await step(page, 'time', 1); await page.locator('#mixBtn').click(); await run(page, 100); await esc(page); await settle(page);
  check('sharing off: nothing more is sent', log.events.length === n1, names(log).slice(n1));
  await page.locator('#nav [data-tab="you"]').click(); await page.locator('#you [data-a="usage"]').click(); await run(page, 100); await page.locator('#nav [data-tab="stats"]').click(); await settle(page);
  check('sharing back on: events resume, no second tester_joined', log.events.length > n1 && last(log, 'tab_viewed').properties.tab === 'stats' && log.events.filter(e => e.event === 'tester_joined').length === 1, names(log).slice(n1));
  // every event the app sends, by name. A new event is added here on purpose, so a stray name fails.
  const known = ['workout_go', 'pebble_sent', 'floor_moves_set', 'allout_set', 'app_opened', 'backup_copied', 'backup_opened', 'backup_restored', 'best_highlighted', 'checkin_opened', 'color_opened', 'color_set', 'counting_set', 'dial_set', 'dials_toggled', 'encouragement_set', 'ends_opened', 'ends_set', 'favorite_opened', 'favorite_source_opened', 'goal_chosen', 'goal_opened', 'how_opened', 'level_changed', 'levels_opened', 'low_impact_set', 'mix_reset', 'mix_shuffled', 'mode_set', 'move_back', 'move_finished', 'move_previewed', 'move_stepped_up', 'moves_viewed', 'music_link_opened', 'music_mood_picked', 'music_opened', 'pace_changed', 'placement_chosen', 'plan_days_set', 'progress_reset', 'questions_offer', 'round_completed', 'setup_finished', 'setup_test_started', 'share_copied', 'sound_set_chosen', 'sounds_opened', 'streak_aim_set', 'streak_came_back', 'streak_comeback_started', 'streak_lost', 'streak_opened', 'streak_paused', 'streak_repair_declined', 'streak_repair_offered', 'streak_rest_kept', 'streak_resumed', 'streak_saved', 'tab_viewed', 'tester_joined', 'theme_set', 'today_length_set', 'tune_opened', 'working_amount_changed', 'workout_abandoned', 'workout_completed', 'workout_paused', 'workout_started', '$identify', '$pageview', '$pageleave', '$autocapture', '$set', '$exception', '$opt_in', '$web_vitals', '$rageclick', '$dead_click'];
  const odd = [...new Set(names(log).filter(n => known.indexOf(n) < 0))];
  check('no unexpected event names', odd.length === 0, odd);
  console.log('event counts:', JSON.stringify(names(log).reduce((a, n) => (a[n] = (a[n] || 0) + 1, a), {})));
  console.log('other PostHog calls:', [...new Set(log.other)].join(', ') || 'none');
  check('the typed name appears in no request sent to PostHog', !/Sam/.test(JSON.stringify(log.events)) && !log.other.some(x => /Sam/.test(x)), log.events.filter(e => /Sam/.test(JSON.stringify(e))).map(e => e.event));
  await ctx.close();
}

// ---------- a tester who declines ----------
{
  const { ctx, page, log } = await session({ query: '?internal=1' });
  await page.locator('[data-a="private"]').click(); await run(page, 100);
  const t = await tester(page);
  check('declining saves the choice, and ?internal=1 is remembered', t && t.share === false && t.internal === true && t.name === '', t);
  await checkin(page, [0, 0, 0, 0, 0]); await run(page, 100);
  await page.locator('#todayBtn').click(); await run(page, 200); await page.locator('#session [data-a="skip"]').click(); await run(page, 3000);
  await page.locator('#sQuit').click(); await page.locator('[data-a="leave"]').click();
  await page.locator('#nav [data-tab="you"]').click(); await settle(page);
  check('declined: PostHog is never contacted', log.hosts.length === 0, log.hosts);
  check('declined: the app works and offers the manual numbers', /Copy my numbers/.test(await page.locator('#you').textContent()) && /Share my activity/.test(await page.locator('#you').textContent()));
  await page.reload(); await run(page, 500); await settle(page);
  check('declined: not asked again, still nothing sent', await page.locator('#scrim').isHidden() && log.hosts.length === 0);
  await page.locator('#nav [data-tab="you"]').click(); await page.locator('#you [data-a="usage"]').click();
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  check('joining later from settings', last(log, 'tester_joined') && last(log, 'tester_joined').properties.source === 'settings' && last(log, 'tester_joined').properties.distinct_id === t.id, names(log));
  await ctx.close();
}

// ---------- 0.30.2: the limits answer stays on the phone ----------
{
  const { ctx, page, log } = await session();
  await new Promise(r => setTimeout(r, 400)); await run(page, 1500);
  await page.locator('#tname').fill('Lee'); await page.locator('[data-a="join"]').click();
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  await checkin(page, [0, 1, 0, 1, 0, 0]); await settle(page);   // a yes to the limits question (the jumping one is then skipped)
  const before = log.events.length;
  await page.locator('#todayBtn').click(); await settle(page);
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('smolo.progress.v1')));
  const all = JSON.stringify(log.events), pc = last(log, 'placement_chosen');
  const taps = log.events.filter(e => /^\$(autocapture|rageclick|dead_click)$/.test(e.event) && /ph-no-capture|"\$el_text":"(Yes|No)"|el_text="(Yes|No)"/.test(JSON.stringify(e.properties)));   // the limits tiles are the only Yes / No tiles
  check('a yes is saved on the phone and turns on low impact', s.limits === true && s.soft === true, [s.limits, s.soft]);
  check('the answer is sent nowhere: no event or property names it, and no tap on its tiles is captured', !/limits|doctor|pregnan/i.test(all) && taps.length === 0 && pc && pc.properties.low_impact === true && !('limits' in pc.properties), { taps: taps.length, pc: pc && Object.keys(pc.properties).filter(k => !/^\$/.test(k)) });
  check('events still flow after it', log.events.length > before, [before, log.events.length]);
  await ctx.close();
}
// ---------- streak events on a returning tester ----------
{
  const st = { v: 1, epoch: 0, updatedAt: 1000, placed: true, intensity: 1, pebbles: 6, streak: 6, best: 6, saves: 0, lastDone: '2026-12-04', joined: 20780, sessions: 6, seenDials: true };
  const who = { id: '11111111-2222-4333-8444-555555555555', name: 'Ana', share: true, joined: true, internal: false, at: 1 };
  const { ctx, page, log } = await session({ state: st, before: ctx => ctx.addInitScript(w => { try { if (!localStorage.getItem('smolo.tester.v1')) localStorage.setItem('smolo.tester.v1', JSON.stringify(w)); } catch (e) {} }, who) });
  await page.waitForFunction(() => window.posthog && window.posthog.__loaded, null, { timeout: 30000 }).catch(() => {});
  await settle(page);
  check('returning tester: no welcome sheet, repair offered', await kind(page) === 'repair');
  await shot(page, 'b03-repair');
  const lost = last(log, 'streak_lost'), off = last(log, 'streak_repair_offered'), op = last(log, 'app_opened');
  check('streak_lost and streak_repair_offered', lost && lost.properties.streak_was === 6 && lost.properties.repair_available === true && off && off.properties.source === 'auto' && off.properties.distinct_id === who.id, names(log));
  check('app_opened carries the state after the streak settled', op && op.properties.trigger === 'load' && op.properties.streak === 0 && op.properties.pebbles_dropped === 6 && op.properties.days_since_last_workout === 3 && op.properties.display_mode === 'browser', op && op.properties);
  await page.locator('[data-a="fix"]').click(); await settle(page);
  // since 0.23.0 a streak is not repaired by a tap: the button starts a comeback workout, and finishing it brings the streak back (kept.mjs follows it to the end)
  const rp = last(log, 'streak_comeback_started'), ws = last(log, 'workout_started');
  check('streak_comeback_started, and the comeback workout opens', rp && rp.properties.streak_was === 6 && ws && ws.properties.source === 'comeback' && !last(log, 'streak_repaired'), [rp && rp.properties, ws && ws.properties.source]);
  await ctx.close();
}
finish();
await browser.close(); server.close();
