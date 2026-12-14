import { APP_URL } from './where.mjs';
// The writing rules as tests (skill rung-writing-rules, version 2, "Checks, A"). The copy chat writes Smolo's words; this suite
// fails a build that breaks one of the rules a machine can count. It rides the design suite's walk of every screen (daudit.mjs) to read
// every word a person can see or hear, plays two workouts for the words that only show mid-move, and reads the moves and Smolo's
// lines from the page itself.
import { browser, open, run, still, check, errors, finish } from './lib6.mjs';
import { tour, newAcc } from './daudit.mjs';
const URL = APP_URL;
const REPORT = process.argv.includes('--report');
// Runs in the page: every piece of text on this screen, whole. kind: seen (drawn), heard (screen reader only), button (a main button).
const WORDS = () => { const out = [], cs = e => getComputedStyle(e), norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const rendered = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = cs(e); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; };
  const desc = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { const t = norm(n.nodeValue), p = n.parentElement; if (!t || !p) continue; const tag = p.tagName.toUpperCase(); if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TITLE') continue; if (!rendered(p)) continue; out.push({ k: p.closest('.vh') ? 'heard' : 'seen', t, d: desc(p) }); }
  for (const el of document.querySelectorAll('body [aria-label],body [placeholder],body [title]')) { if (!rendered(el)) continue; for (const a of ['aria-label', 'placeholder', 'title']) { const t = norm(el.getAttribute(a)); if (t) out.push({ k: 'heard', t, d: desc(el) + '@' + a }); } }
  for (const el of document.querySelectorAll('body .btn.primary')) { if (rendered(el)) out.push({ k: 'button', t: norm(el.textContent), d: desc(el) + (el.dataset.a ? '[' + el.dataset.a + ']' : '') }); }
  return out; };
const all = new Map();   // text -> { k, t, d, at }
const add = (list, at) => { for (const x of list) { const key = x.k + '|' + x.t; if (!all.has(key)) all.set(key, Object.assign({ at }, x)); } };
const words = s => s.replace(/[’']/g, '’').split(/\s+/).filter(w => /[A-Za-z]/.test(w));
try {
  // ---------- the walk: every screen, every sheet ----------
  const acc = newAcc(); acc.also = async (page, stop) => add(await page.evaluate(WORDS), stop);
  await tour(URL, acc, {});
  // ---------- two workouts, read as they run ----------
  const L = n => ({ push: n, legs: n, core: n, cardio: n });
  const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', streak: 2, best: 2, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, tapHints: 5 };
  const going = [];   // what was on a move screen while the move was going: [label words, cue shown, text]
  const said = new Set(), toasts = new Set(); let moves = 0;
  for (const [tag, st, opt] of [['beginner', Object.assign({}, base, { lv: L(1), pebbles: 3 }), {}], ['intermediate', Object.assign({}, base, { lv: L(2) }), {}], ['own count', Object.assign({}, base, { lv: L(2), pebbles: 18, mode: 'custom', tune: { mins: 10, focus: 'auto', gear: 'none', style: 'strength', seed: 0 } }), { follow: false }]]) {
    const { ctx, page } = await open(URL, Object.assign({ kept: true, follow: true, program: tag !== 'own count', dials: false, viewport: { width: 390, height: 844 }, state: st }, opt));
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 700);
    const tapA = async a => { const l = page.locator('#session [data-a="' + a + '"]'); if (await l.count()) await l.first().click(); };   // a set can end by itself while the suite waits
    for (let g = 0; g < 4000; g++) {
      const s = await page.evaluate(() => { const q = x => document.querySelector('#session ' + x), b = document.getElementById('sBody'), cue = q('#sBody .cue'), say = document.getElementById('say'), toast = document.querySelector('.toast');
        return { acts: [...document.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(x => x.dataset.a), running: !!b && b.classList.contains('running'), counting: !!b && b.classList.contains('counting'), u: (document.getElementById('doseU') || {}).textContent || '', n: (document.getElementById('doseN') || {}).textContent || '',
          cue: !!cue && getComputedStyle(cue).display !== 'none' && cue.textContent.trim() !== '', say: say && !say.hidden ? say.textContent : '', toast: toast ? toast.textContent : '', rest: !!q('.resttake'), name: (q('.s-name:not(.vh)') || {}).textContent || '' }; });
      if (s.say) said.add(s.say); if (s.toast) toasts.add(s.toast);
      if (s.acts.includes('feelsave') || s.acts.includes('close')) break;
      if ((s.running || s.counting) && !s.rest && s.u !== 'get set') { going.push([s.u, s.cue, tag + ': ' + s.name + ' ' + s.n]); }
      if (g % 9 === 0) add(await page.evaluate(WORDS), 'workout (' + tag + ')');
      if (s.acts.includes('savecount')) { await tapA('plus5'); await tapA('savecount'); await run(page, 200); continue; }
      if (s.acts.includes('counted')) { await run(page, 400); add(await page.evaluate(WORDS), 'workout (' + tag + ')'); await tapA('counted'); await run(page, 120); continue; }
      if (s.acts.includes('done') && !s.running) { await tapA('done'); await run(page, 200); continue; }
      if (s.acts.includes('maxdone') && s.u !== 'get set' && /^past /.test(s.u)) { await run(page, 9000); const b = await page.evaluate(() => { const y = document.getElementById('say'); return y && !y.hidden ? y.textContent : ''; }); if (b) said.add(b); await tapA('maxdone'); await run(page, 200); continue; }
      if (s.acts.includes('stophold') && /^past /.test(s.u)) { await run(page, 12000); const b = await page.evaluate(() => { const y = document.getElementById('say'); return y && !y.hidden ? y.textContent : ''; }); if (b) said.add(b); await tapA('stophold'); await run(page, 200); continue; }
      if (s.acts.includes('start') && !s.running && !s.counting) { moves++; add(await page.evaluate(WORDS), 'workout (' + tag + ')'); await tapA('start'); await run(page, 300); continue; }
      await run(page, 400); }
    await ctx.close(); }
  for (const t of said) add([{ k: 'seen', t, d: 'partner bubble' }], 'workout'); for (const t of toasts) add([{ k: 'seen', t, d: 'toast' }], 'workout');
  // ---------- the page's own lists: the moves and the partner's lines ----------
  const { ctx, page } = await open(URL, { kept: true, state: base }); await run(page, 300);
  const lib = await page.evaluate(() => { const C = window.SmoloCore; return { moves: Object.entries(C.MOVES).map(([id, m]) => ({ id, name: m.name, tip: m.tip || '', how: m.cue || '' })), cheer: C.CHEER }; });
  await ctx.close();
  for (const m of lib.moves) add([{ k: 'seen', t: m.name, d: 'move name' }, { k: 'seen', t: m.tip, d: 'cue of ' + m.id }, { k: 'seen', t: m.how, d: 'how of ' + m.id }].filter(x => x.t), 'moves');
  const lines = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === 'string');
  for (const [k, v] of Object.entries(lib.cheer)) for (const t of lines(v)) add([{ k: 'seen', t, d: 'partner, ' + k }], 'partner');
  const texts = [...all.values()], seen = texts.filter(x => x.k !== 'button');
  const show = list => list.slice(0, 12).map(x => '"' + x.t.slice(0, 90) + '" ' + x.d + ' @' + x.at);

  // 0.30.2: five moves left the app (burpees, back squat, deadlift, bench press, barbell overhead press), so 85 moves, not 90; and the leg workout's
  // card and sheet are gone from the walk, so 80 stops, not 85
  check('the walk and the workouts read the app whole (' + acc.stops.length + ' stops, ' + texts.length + ' different pieces of text, ' + lib.moves.length + ' moves)', acc.errors.length === 0 && acc.stops.length >= 80 && texts.length >= 600 && lib.moves.length >= 85 && going.length >= 100, [acc.errors.slice(0, 4), acc.stops.length, texts.length, going.length]);

  // ---------- 1. punctuation ----------
  const bang = seen.filter(x => /!/.test(x.t)), emoji = seen.filter(x => /\p{Extended_Pictographic}/u.test(x.t)), dash = seen.filter(x => /—|\s[–-]\s|\s[–-]$|^[–-]\s/.test(x.t));
  check('no exclamation mark in any text a person can see or hear', bang.length === 0, show(bang));
  check('no emoji in any text', emoji.length === 0, show(emoji));
  check('no dash used as punctuation', dash.length === 0, show(dash));

  // ---------- 2. words that fail the build, and names the term list retired ----------
  const FAIL = ['oops', 'something went wrong', 'are you sure', 'welcome to', 'journey', 'seamless', 'effortless', 'elevate', 'empower', 'supercharge', 'game-changer', 'unleash', 'delve', 'amazing', 'awesome', 'great job', 'nice work', 'well done', 'you’ve got this', 'let’s get started', 'engage your core', 'proper form', 'good form', 'listen to your body',
    // added in version 2 of the rules (Dec 12)
    'crush', 'crushing', 'crushed', 'beast mode', 'no excuses', 'transform', 'transforms', 'transformation', 'best version of yourself', 'new year new you', 'new year, new you', 'gamified', 'burn fat'];
  const hit = (list, x) => { const t = x.t.replace(/'/g, '’').toLowerCase(); return list.filter(w => new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(t)); };
  const generic = texts.map(x => [x, hit(FAIL, x)]).filter(p => p[1].length);
  check('none of the words that mark a generic draft (the dated list in the writing rules)', generic.length === 0, generic.slice(0, 12).map(p => p[1].join('+') + ': ' + show([p[0]])[0]));
  // one name per thing: the retired names. Only names that can mean nothing else in this app are listed; the rest need a person.
  const RETIRED = ['flame', 'fire', 'burn', 'ember', 'session', 'sessions', 'routine', 'exercise', 'exercises', 'drill', 'tier', 'milestone', 'coach’s pick', 'the coach’s moves', 'buddy', 'climber', 'avatar', 'days in a row', 'daily streak', 'streak freeze', 'streak repair', 'max set', 'max sets', 'burnout', 'assessment', 'personal record', 'this device', 'you page', 'your page', 'tap when you’re done', 'intensity level',
    // added in version 2 of the rules (Dec 12): the term list's "Never" column, where the word has no honest use in this app.
    // Left to a person: earn and collect (a perfect week earns a streak save), restore (a backup code is restored), playlist (a playlist on Spotify), check, plan, level, course, map, path, record, break.
    'mascot', 'trainer', 'token', 'tower', 'repair', 'freeze', 'shield', 'skin', 'costume', 'challenge', 'circuit', 'personal best', 'personal bests', 'smolo does', 'smolo holds', 'rung’s pick'];
  const old = texts.map(x => [x, hit(RETIRED, x)]).filter(p => p[1].length);
  check('one name per thing: no name the term list retired (session, max set, coach’s pick, the You page ...)', old.length === 0, old.slice(0, 12).map(p => p[1].join('+') + ': ' + show([p[0]])[0]));
  // 0.26.0 (build order 1): the old nouns are gone from every text a person can see. "floor" stays where it is the ground under a move, and
  // "Mountain climbers" is a move, so the floor rule looks for the old ladder's floors (a named or numbered floor, or floors) and climb leaves climbers alone.
  const OLDN = [/\brungs?\b/i, /\bladders?\b/i, /\bXP\b/, /\bleagues?\b/i, /\bpartners?\b/i, /\bcoach(?:es|’s)?\b/i, /\b(?:Plus|Pro)\b/, /\bclimb(?!ers?\b)\w*/i, /\b(?:ground|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|next) floor\b|\bfloors\b|\bfloor \d/i];
  const oldN = texts.filter(x => OLDN.some(r => r.test(x.t)));
  check('no gone word in any text a person can see: Rung, rung, ladder, climb, XP, league, partner, Coach, Plus or Pro, or a floor of the old ladder', oldN.length === 0, show(oldN).slice(0, 12));
  const lvl = seen.filter(x => /\blevel \d/i.test(x.t));
  check('"level" is the person’s level; the intensity dial is a bare number, never "level 6"', lvl.length === 0, show(lvl));

  // ---------- 3 and 4. the moves ----------
  const sent = s => s.split(/(?<=[.?])\s+/).filter(Boolean);
  const noTip = lib.moves.filter(m => { const n = words(m.tip).length; return n < 1 || n > 6; }), longHow = lib.moves.filter(m => words(m.how).length > 50), noHow = lib.moves.filter(m => !m.how), longSent = lib.moves.filter(m => sent(m.how).some(s => words(s).length > 22));
  check('every move has one cue of one to six words', noTip.length === 0, noTip.map(m => m.id + ': "' + m.tip + '"').slice(0, 10));
  check('every move has its full words (How), 50 words at most', noHow.length === 0 && longHow.length === 0, noHow.map(m => m.id).concat(longHow.map(m => m.id + ' ' + words(m.how).length)).slice(0, 12));
  check('no sentence in the full words runs past 22 words', longSent.length === 0, longSent.map(m => m.id + ': ' + sent(m.how).filter(s => words(s).length > 22).map(s => words(s).length + ' "' + s.slice(0, 60) + '"').join(' / ')).slice(0, 10));
  const counts = new Set(lib.moves.map(m => sent(m.how).length));
  check('the full words are not cut to one template: moves differ in how many sentences they need', counts.size >= 3, [...counts]);

  // ---------- 5. what Smolo says ----------
  const marks = Object.entries(lib.cheer).filter(([k]) => k !== 'rest'), many = marks.filter(([k, v]) => !Array.isArray(v) || v.length !== 1);
  check('each mark Smolo calls has exactly one wording (a rest may pick among recovery cues)', marks.length >= 6 && many.length === 0 && Array.isArray(lib.cheer.rest), many);

  // ---------- 6. buttons ----------
  const btns = texts.filter(x => x.k === 'button'), wordy = btns.filter(x => words(x.t).length > 4);
  check('a main button has four words or fewer (' + btns.length + ' seen)', btns.length >= 10 && wordy.length === 0   /* 0.26.0: setup has fewer main buttons */, show(wordy));

  // ---------- 7. while a move is going ----------
  const cueUp = going.filter(g => g[1]), wordyLabel = [...new Set(going.map(g => g[0]))].filter(u => words(u).length > 3);
  check('while a move is going its words are off the screen: no cue line', cueUp.length === 0, cueUp.slice(0, 5));
  check('while a move is going the label beside the number has three words or fewer, not counting numbers', wordyLabel.length === 0, wordyLabel.slice(0, 10));
  if (REPORT) console.log('LABELS WHILE GOING: ' + [...new Set(going.map(g => g[0]))].join(' | ') + '\nPARTNER SAID: ' + [...said].join(' | ') + '\nTOASTS: ' + [...toasts].join(' | ') + '\nBUTTONS: ' + btns.map(b => b.t).join(' | '));

  // ---------- 8. money ----------
  // 0.26.0 (the clean cut): no plans sheet, no price and no coach anywhere a person can read
  const sold = texts.filter(x => /\bPlus\b|\bCoach\b|\$\d|a month\b.*\$|free season|Founding season/.test(x.t));
  check('nothing is sold: no plan, price or coach in any text', sold.length === 0, sold.slice(0, 5).map(x => x.t.slice(0, 60)));
  // ---------- 10. no line about a streak says ended, lost, broken, broke, reset or gone (copy queue, Dec 13: the pile leads) ----------
  { const src = (await import('node:fs')).readFileSync(new globalThis.URL('../app/src/index.html', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const lits = src.match(/'(?:[^'\\\n]|\\.)*'/g) || [];
    const bad = lits.filter(l => /streak/i.test(l) && /\b(ended|lost|broken|broke|reset|gone)\b/i.test(l));
    check('no line that says "streak" also says ended, lost, broken, broke, reset or gone', bad.length === 0, bad.slice(0, 5)); }
  // ---------- 9. counts read right (copy queue, Dec 12 night): 1 takes the singular, everywhere ----------
  { const one = { v: 2, placed: true, based: true, pebbles: 1, sessions: 1, streak: 1, best: 1, minutes: 1, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, pb: { pushup: 1 }, base: { pushup: 1 }, totals: { squat: [1, 0, 1] }, mode: 'program', lv: { push: 0, legs: 0, core: 0, cardio: 0 } };
    const o = await open(URL, { kept: true, follow: true, program: true, dials: false, state: one }); await run(o.page, 400);
    let all = '';
    for (const t of ['today', 'trail', 'stats', 'you']) { await o.page.locator('#nav [data-tab="' + t + '"]').click(); await run(o.page, 300); all += '\n' + await o.page.locator('#tab-' + t).innerText(); }
    const plurals = all.match(/\b1 (pebbles|workouts|reps|days|seconds)\b/g) || [];
    check('no screen says "1 pebbles", "1 workouts", "1 reps", "1 days" or "1 seconds"', plurals.length === 0, plurals);
    await o.ctx.close(); }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the copy suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
