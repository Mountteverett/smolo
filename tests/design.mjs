import { APP_FILE, SRC_FILE, TESTS } from './where.mjs';
import path from 'node:path';
// The design rules as tests (rung-design-rules, "Checks a build can run by itself"). A build that breaks a rule fails here.
// Three kinds of check:
//   strict  - must hold on every screen of the tour, in light and in dark;
//   ratchet - a rule the app does not fully meet yet. The count of breaks is recorded below and may only go down. Lower the number when you fix some.
//   allowed - a named exception with its reason, kept short.
import { browser, open, run, still, playThrough, ls, check, errors, finish } from './lib6.mjs';
import { tour, newAcc, SEED, VP } from './daudit.mjs';
import fs from 'node:fs';
const SRC = SRC_FILE, DIST = APP_FILE, URL = 'file://' + DIST;   // the two overrides let the suite be pointed at an older build, to see that it catches what it should
const src = fs.readFileSync(SRC, 'utf8'), dist = fs.readFileSync(DIST, 'utf8');

// ---- ratchets: known breaks, counted at 0.22.0. These may only go down. ----
const KNOWN = { rawColors: 50, radii: 28, durations: 40, curves: 10 };
// ---- allowed exceptions ----
const ALLOW = {
  easeIn: [/sweat [\d.]+s ease-in/],                                  // a sweat drop falls under gravity inside the partner's picture: an illustration, not interface
  svgUnits: [/\.qring \.qtx/, /\.qring \.qtu/],                       // text inside a scaled picture, sized in the picture's own units; the tour measures what reaches the screen
  gradients: [/mask-image:linear-gradient/],                          // a fade at the edge of the dial tape is a mask, not a fill
};

const css = [...src.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = css.replace(/:root[^{]*\{[^}]*\}/g, '').replace(/@media \(prefers-color-scheme:dark\)\{\s*\}/g, '');
const decls = prop => [...css.matchAll(new RegExp('(?:^|[;{\\s])' + prop + ':([^;}]+)', 'g'))].map(m => m[1].trim());
const uniq = a => [...new Set(a)];
try {
  // ---------- type ----------
  const faces = [...dist.matchAll(/@font-face\{font-family:"([^"]+)";font-style:normal;font-weight:(\d+);font-display:block;src:url\(data:font\/woff2;base64,/g)].map(m => m[1] + ' ' + m[2]);
  check('type: the two families ship inside the file, three weights, nothing fetched from a font server', faces.join() === 'Barlow 500,Barlow 700,Big Shoulders Display 900' && !/fonts\.googleapis|fonts\.gstatic|@import/.test(dist) && !/<link[^>]+stylesheet/.test(dist), faces);
  const stacks = (css.match(/--(?:display|body):[^;]+/g) || []).join(' '), fonts = uniq([...css.matchAll(/(?:^|[;{\s])font:([^;}]+)/g)].map(m => m[1].trim())).filter(v => !/(var\(--display\)|var\(--body\)|^inherit)$/.test(v));
  check('type: no banned face anywhere, and no third family: every font is one of the two stacks', !/\b(Inter|Roboto|Geist|Space Grotesk|Arial)\b/.test(css) && /"Big Shoulders Display"/.test(stacks) && /"Barlow"/.test(stacks) && !/font-family:/.test(rules) && !/monospace|system-ui|cursive/.test(css) && fonts.length === 0, { stacks, fonts });
  const smallCss = [...css.matchAll(/([^{}]*)\{[^{}]*?font(?:-size)?:[^;}]*?\b(\d+(?:\.\d+)?)px/g)].filter(m => parseFloat(m[2]) < 13 && !ALLOW.svgUnits.some(r => r.test(m[1]))).map(m => m[1].trim().slice(-40) + ' ' + m[2]);
  check('type: no rule sets text under 13px', smallCss.length === 0, smallCss.slice(0, 8));
  check('type: no emoji in the source', !/\p{Extended_Pictographic}/u.test(src.replace(/[©®™]/g, '')), (src.match(/\p{Extended_Pictographic}/gu) || []).slice(0, 10));

  // ---------- color ----------
  const raw = rules.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g) || [];
  check('color (ratchet): colors typed into rules instead of tokens: ' + raw.length + ', was ' + KNOWN.rawColors + ' at 0.22.0', raw.length <= KNOWN.rawColors, raw.length);
  const grads = (rules.match(/[\w-]+:[^;}]*gradient\([^;}]*/g) || []).filter(g => !ALLOW.gradients.some(r => r.test(g)));
  check('color: no gradient on an ordinary screen (summit looks keep theirs in data), no glass or blur', grads.length === 0 && !/backdrop-filter|blur\(/.test(rules), grads.slice(0, 4));
  const root = (css.match(/:root\{([^}]*)\}/) || [])[1] || '', darkA = (css.match(/:root:not\(\[data-theme="light"\]\)\{([^}]*)\}/) || [])[1] || '', darkB = (css.match(/:root\[data-theme="dark"\]\{([^}]*)\}/) || [])[1] || '';
  const names = b => uniq((b.match(/--[\w-]+(?=:)/g) || [])), need = ['--bg', '--sheet', '--surface', '--sunk', '--ink', '--mute', '--line', '--rail', '--go', '--scrim', '--shadow'];
  check('color: light and dark are both complete, and the two dark blocks say the same thing', need.every(n => names(root).includes(n) && names(darkA).includes(n)) && darkA.replace(/\s+/g, '') === darkB.replace(/\s+/g, ''), need.filter(n => !names(darkA).includes(n)));

  // ---------- shape, motion ----------
  const radii = uniq(decls('border-radius').filter(v => !/var\(/.test(v)));
  check('shape (ratchet): corner sizes typed in by hand, not from a scale of tokens: ' + radii.length + ' different, was ' + KNOWN.radii, radii.length <= KNOWN.radii, radii.length);
  const motion = [...css.matchAll(/(?:transition|animation)(?:-[a-z-]+)?:([^;}]+)/g)].map(m => m[1]);
  const durs = uniq(motion.join(' ').match(/(?<![\w.(-])\d*\.?\d+m?s\b/g) || []), curves = uniq((motion.join(' ').match(/cubic-bezier\([^)]*\)|\bease-in-out\b|\bease-out\b|\bease\b(?!-)/g) || []));
  check('motion (ratchet): durations typed in by hand: ' + durs.length + ' different, was ' + KNOWN.durations, durs.length <= KNOWN.durations, durs.length);
  check('motion (ratchet): curves other than the one named curve: ' + curves.length + ', was ' + KNOWN.curves, curves.length <= KNOWN.curves, curves);
  check('motion: no "transition: all"', !motion.some(m => /(^|[\s,])all(\s|$)/.test(m)));
  const easeIn = [...css.matchAll(/[^{};]*\bease-in\b(?!-)[^;}]*/g)].map(m => m[0]).filter(m => !ALLOW.easeIn.some(r => r.test(m)));
  check('motion: no ease-in on interface', easeIn.length === 0, easeIn.slice(0, 4));
  const layoutProps = /^(width|height|min-width|min-height|max-width|max-height|margin|padding|left|right|top|bottom|inset)(-|$)/, tprops = uniq([...css.matchAll(/transition(?:-property)?:([^;}]+)/g)].flatMap(m => m[1].split(',').map(p => p.trim().split(/\s+/)[0]))).filter(p => layoutProps.test(p));
  const kf = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].filter(m => /(?:^|[;{\s])(width|height|margin(?:-\w+)?|padding(?:-\w+)?|left|right|top|bottom)\s*:/.test(m[2])).map(m => m[1]);
  check('motion: nothing animates width, height, margin, padding or position offsets', tprops.length === 0 && kf.length === 0, { tprops, kf });
  // the pebble drop and the opening's drop set their curves per keyframe (the brand system: a fall, then ease), so their own timing is linear
  check('motion: linear only on loops, on bars that track time, and on the drops whose keyframes carry their curves (the pebble, the opening, the Start button)', (css.match(/[^{};]*\blinear\b[^;}]*/g) || []).every(m => /infinite|gradient|\b(pldrop|introdrop|stdrop)\b/.test(m)), (css.match(/[^{};]*\blinear\b[^;}]*/g) || []).filter(m => !/infinite|gradient|\b(pldrop|introdrop|stdrop)\b/.test(m)).slice(0, 4));

  // ---------- every screen, light and dark ----------
  const acc = newAcc(); await tour(URL, acc, {}); await tour(URL, acc, { dark: true });
  const taps = [...acc.taps.values()], texts = [...acc.texts.values()];
  check('the tour reached every stop without a snag (' + acc.stops.length + ' stops, ' + taps.length + ' tappable things, ' + texts.length + ' pieces of text)', acc.errors.length === 0 && acc.stops.length >= 160 && taps.length >= 95 && texts.length >= 340   /* 0.26.0: the partner cards, the League tab and the XP chip are gone, so there is less to tap and to read */, acc.errors.slice(0, 6).concat(acc.stops.length));
  const small = taps.filter(t => !t.ok).map(t => t.w + 'x' + t.h + ' ' + t.d + ' @' + t.stop);
  check('every tap target is at least 44 by 44 on a 390 by 844 screen', small.length === 0, small.slice(0, 8));
  const flat = taps.filter(t => !t.press).map(t => t.d + ' @' + t.stop);
  check('everything tappable has a pressed state', flat.length === 0, flat.slice(0, 8));
  // 0.26.0: the back plane (the huge quiet number, or a move's name behind the figure) is decoration. It is hidden from screen readers and the same
  // fact stands in front of it in ink, so it is left out of the contrast check. The owner accepted this on Dec 11 ("Accept the conflicts").
  const low = texts.filter(t => t.ratio < t.need && !t.dis && !/bignum|mv-back|mvBack|todayNum|k-num/.test(t.d)   /* k-num: the dial's number is white on the knob's dark face, which is SVG this walk cannot see behind it */).map(t => t.theme + ' ' + t.fg + ' on ' + t.bg + ' = ' + t.ratio + ' (needs ' + t.need + ') ' + t.d + ' "' + t.t + '" @' + t.stop);
  check('every text and background pair meets its contrast ratio, in light and in dark', low.length === 0, low.slice(0, 8));
  const tiny = texts.filter(t => t.fs < 12.99).map(t => t.fs + 'px ' + t.d + ' "' + t.t + '" @' + t.stop);
  check('no text on any screen is under 13px', tiny.length === 0, tiny.slice(0, 8));
  const fams = uniq(texts.map(t => t.fam)).sort(), wts = uniq(texts.map(t => t.fam + ' ' + t.w)).sort();
  check('only the two families reach the screen, in the three weights that ship', fams.join() === 'Barlow,Big Shoulders Display' && wts.every(w => ['Barlow 500', 'Barlow 700', 'Big Shoulders Display 900'].includes(w)), { fams, wts });
  check('no emoji in interface text', acc.emoji.size === 0, [...acc.emoji.values()].slice(0, 6));

  // ---------- digits hold their width ----------
  { const { ctx, page } = await open(URL, { prep: true, program: true, dials: false, state: SEED, viewport: VP });
    await run(page, 400); await page.locator('#todayBtn').click(); await run(page, 600); await page.locator('#session [data-a="start"]').click(); await run(page, 3600);
    const w = await page.evaluate(() => { const el = document.getElementById('doseN'), keep = el.textContent, m = s => { el.textContent = s; return Math.round(el.getBoundingClientRect().width * 100) / 100; };
      const clock = new Set(), two = new Set(), one = new Set(); for (let t = 0; t < 600; t++) clock.add(m(Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'))); for (let n = 10; n < 100; n++) two.add(m(String(n))); for (let n = 0; n < 10; n++) one.add(m(String(n)));
      el.textContent = keep; return { clock: [...clock], two: [...two], one: [...one], font: getComputedStyle(el).fontFamily.split(',')[0], tnum: getComputedStyle(el).fontVariantNumeric }; });
    check('the timer is the same width at every value from 0:00 to 9:59, and so is a count from 0 to 99', w.clock.length === 1 && w.two.length === 1 && w.one.length === 1 && /tabular-nums/.test(w.tnum), w);
    // the clock jumps a minute (a locked phone): the workout is where the clock says, with no negative or stuck number
    const before = await page.evaluate(() => ({ n: document.getElementById('doseN').textContent, at: document.querySelector('#sCount') ? document.querySelector('#sCount').textContent : '' }));
    await page.clock.fastForward(60000); await run(page, 400);
    const after = await page.evaluate(() => { const s = document.getElementById('session'); return { open: !s.hidden, n: (document.getElementById('doseN') || {}).textContent || '', at: document.querySelector('#sCount') ? document.querySelector('#sCount').textContent : '', acts: [...s.querySelectorAll('#sActions [data-a],#sZones:not([hidden]) [data-a]:not([disabled])')].map(b => b.dataset.a).join() }; });
    check('after the clock jumps forward 60 seconds the workout has moved on with it: no negative number, nothing stuck', after.open && !/-/.test(after.n) && (after.at !== before.at || after.n !== before.n) && after.acts.length > 0, { before, after });
    await ctx.close(); }

  // ---------- reduced motion: the app is fully usable ----------
  { const { ctx, page } = await open(URL, { follow: true, reduced: true, viewport: VP });
    const tap = async (sel, ms = 500) => { const l = page.locator(sel).first(); if (await l.count()) { await l.click({ timeout: 2500 }).catch(() => {}); await run(page, ms); await still(page, 120); return true; } return false; };
    // since 0.26.0 setup is the promise and one question, and the answer starts the first workout
    await tap('#scrim [data-a="next"]'); await tap('#scrim [data-begin="fresh"]', 700);
    const placed = (await ls(page)).placed;
    const r = await playThrough(page, { maxFor: 4000 }); if (r === 'feelsave') await tap('#session [data-a="feelsave"]', 2600);
    const reward = await page.evaluate(() => !!document.querySelector('#session [data-a="asklater"]')); await tap('#session [data-a="asklater"]', 900);   // the first reward offers the rest of the questions; Later closes it
    for (const t of ['trail', 'stats', 'you', 'today']) await tap('#nav [data-tab="' + t + '"]', 300);
    await tap('#chipStreak'); const sheet = await page.evaluate(() => !document.getElementById('scrim').hidden); await tap('#scrim [data-a="x"]');
    const st = await ls(page);
    check('with reduced motion on: setup, a whole workout, the reward, every tab and a sheet all work', placed === true && r === 'feelsave' && reward && sheet && st.pebbles === 1 && st.sessions === 1 && st.streak === 1, { placed, r, reward, sheet, pebbles: st.pebbles });
    await ctx.close(); }

  // ---------- progress is sacred: a save written by an earlier version still loads ----------
  for (const ver of ['0.20.0', '0.21.0']) {
    const old = JSON.parse(fs.readFileSync(path.join(TESTS, 'fixtures/save-') + ver + '.json', 'utf8'));
    const { ctx, page } = await open(URL, { follow: true, viewport: VP, setup: c => c.addInitScript(s => { try { if (!localStorage.getItem('smolo.progress.v1')) localStorage.setItem('smolo.progress.v1', s); } catch (e) {} }, JSON.stringify(old)) });
    await run(page, 500); const now = await page.evaluate(() => window.SmoloCore.normalize(JSON.parse(localStorage.getItem('smolo.progress.v1')))), ui = await page.evaluate(() => ({ setup: !document.getElementById('scrim').hidden, btn: (document.getElementById('todayBtn') || {}).textContent || '', streak: document.getElementById('streakN').textContent }));
    const same = ['streak', 'best', 'sessions', 'goal', 'lastDone', 'placed', 'based', 'mode', 'hue'].filter(k => JSON.stringify(now[k]) !== JSON.stringify(old[k]));
    check('progress in the shape ' + ver + ' saved it is read as it was left: pebbles, streak, goal and levels kept, no setup asked again', same.length === 0 && now.pebbles === old.rung && JSON.stringify(now.lv) === JSON.stringify(old.lv) && !ui.setup && ui.streak === String(old.streak) && ui.btn.length > 0, { same, ui });
    await ctx.close();
  }
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the design suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
