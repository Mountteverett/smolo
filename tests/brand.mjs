// The brand system (claude/smolo-brand-system.md, Dec 12, 2026): type, motion and the pebble, checked on the built file.
// Section 5 of that page lists the checks; the sound ones live in sounds.mjs.
import fs from 'fs';
import { APP_URL, APP_FILE } from './where.mjs';
import { browser, open, run, check, errors, finish, playThrough, toQuestions, still } from './lib6.mjs';
const URL = APP_URL;
const html = fs.readFileSync(APP_FILE, 'utf8');
const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].trim(), body: m[2] }));
const decls = (prop) => rules.flatMap(r => r.body.split(';').map(d => d.trim()).filter(d => d.startsWith(prop + ':')).map(d => ({ sel: r.sel, v: d.slice(prop.length + 1).trim() })));
const FONT = /^(\d00|inherit) ?(\S+?|clamp\([^)]*\)|min\([^)]*\))?(?:\/([\d.]+))? ?(var\(--(?:body|display)\))?$/;
const shorthand = decls('font').filter(d => d.v !== 'inherit').map(d => { const m = d.v.match(FONT) || []; return { sel: d.sel, w: m[1], size: m[2], lh: m[3], raw: d.v }; });

// ---------- type: weights, sizes and line heights in the styles ----------
const faces = [...css.matchAll(/@font-face\{font-family:"([^"]+)";[^}]*font-weight:(\d+)/g)].map(m => m[1] + ' ' + m[2]).sort().join(', ');
check('only Barlow 500 and 700 and Big Shoulders 900 are built in', faces === 'Barlow 500, Barlow 700, Big Shoulders Display 900', faces);
const weights = shorthand.map(d => d.w).concat(decls('font-weight').map(d => d.v)).filter(w => !['500', '700', '900', 'inherit'].includes(w));
check('no other weight is asked for anywhere in the styles', weights.length === 0, weights);
// Drawn, not text: the pile's number and the stack's number sit in an SVG's own units, and the back plane's word and number are fitted to their box.
const SIZE_EXEMPT = { '.pl-num': '46px', '.stk-n': '30px', '.clk-n': '46px', '.mv-back span': '96px', '.bignum': 'min(132cqh,calc(124cqw/var(--d,1)))', '.ci-num .bignum': 'min(124cqh,calc(124cqw/var(--d,1)))' };
const sizes = shorthand.map(d => ({ sel: d.sel, v: d.size })).concat(decls('font-size')).filter(d => d.v && !/^var\(--fs-(fill|hero|head|title|body|small)\)$/.test(d.v) && SIZE_EXEMPT[d.sel] !== d.v);
check('every font size is one of the six tokens (or a drawing: the number on the pile, the stack’s number, the back plane)', sizes.length === 0, sizes);
const LH = ['.74', '.84', '1', '1.08', '1.15', '1.25', '1.3', '1.45'];
const lhs = shorthand.filter(d => d.lh && !LH.includes(d.lh) && d.sel !== '.mv-back span')   // the back plane's word is drawn, fitted to its box.map(d => d.sel + ' ' + d.lh).concat(decls('line-height').filter(d => !LH.includes(d.v.replace(/^0\./, '.')) && d.v !== 'normal').map(d => d.sel + ' ' + d.v));
check('every line height is one of .74, .84, 1, 1.08, 1.15, 1.25, 1.3, 1.45', lhs.length === 0, lhs);
const tokens = /--fs-fill:min\(100cqh,220px\);--fs-hero:clamp\(88px,27vw,128px\);--fs-head:clamp\(28px,8\.4vw,36px\);--fs-title:22px;--fs-body:16px;--fs-small:13px;/.test(css);
check('the six size tokens hold the values the brand page sets', tokens);

// ---------- motion in the styles ----------
const motion = decls('transition').concat(decls('animation'));
const words = motion.filter(d => /(^|[\s,])(ease|ease-in|ease-out|ease-in-out)([\s,]|$)/.test(d.v.replace(/var\([^)]*\)/g, ' ')));
check('no ease, ease-in, ease-out or ease-in-out keyword: the four curve tokens do the work', words.length === 0, words.map(d => d.sel));
const beziers = rules.filter(r => /cubic-bezier/.test(r.body) && !/^:root/.test(r.sel));
check('no cubic-bezier outside :root', beziers.length === 0, beziers.map(r => r.sel));
// A duration written as a number: allowed for the demos' and figures' own tempo, the opening's sequence and the failsafe, and plain delays.
const TEMPO = /^\.ga-|c-sweat|^\.intro|\.wm-|introdrop|^\.mv-fig|\.fig\b/;
const literal = motion.filter(d => !TEMPO.test(d.sel)).filter(d => {
  const v = d.v.replace(/calc\([^)]*\)/g, '').replace(/var\([^)]*\)/g, 'T');
  return v.split(',').some(part => { const times = part.match(/\b[\d.]+m?s\b/g) || []; const dur = part.includes('T') ? 0 : times.length; return dur > 0 && !/^\s*(none|scale|transform|opacity)\s*$/.test(part); });
});
check('every duration is a --t-* token (delays may be numbers; the demos and the opening keep their own tempo)', literal.length === 0, literal.map(d => d.sel + ' ' + d.v));
const presses = rules.filter(r => /:active/.test(r.sel) && /\bscale\s*:/.test(r.body)).filter(r => !/scale:\.96\b/.test(r.body) && !/scale:1\b/.test(r.body));
check('every press is scale .96 (two rules undo it: the tab bar\'s button, whose icon presses, and Smolo, who squashes)', presses.length === 0, presses.map(r => r.sel + '{' + r.body + '}'));
const LOOPS = /^\.ga-(lift|a|b|beat|day)$|^\.tp i\.next$|c-sweat|^\.sma\.breathe \.smq$|^\.zones:not\(\.rest\):not\(\.hint\) \.zn\.zs( \.za|::before)$/;   // 0.28.1: Smolo breathes while it rests with the person (guided look, check 9). 0.30.2: the faint skip mark comes back now and then (Everett, Dec 13)
const loops = rules.filter(r => /animation:[^;]*infinite/.test(r.body) && !LOOPS.test(r.sel));
check('nothing loops but the demos, the pip of the move that is coming, the sweat, and Smolo resting', loops.length === 0, loops.map(r => r.sel));
check('the drop clacks as the pebble lands (360 ms), and a stack\'s second clack as the pile settles (620 ms)', /clack\(REDUCED\?0:\.36,0\);if\(full\)\{clack\(REDUCED\?\.2:\.62,-2\);\}/.test(html));
check('the opening calls no sound in the code (brand system 1.1: no clack(1.04), no clack at all)', !/box\.classList\.add\('first'[^;]*\);clack/.test(html) && !/clack\(1\.(04|24)/.test(html));
// Brand system 1.1, check 15: nothing plays before the first tap. Every sound asked for is logged, awake or not, so an empty log is real.
for (const reduced of [false, true]) {
  const { ctx, page } = await open(URL, { follow: true, intro: true, reduced });
  await page.waitForTimeout(400); await run(page, 3000); await page.waitForTimeout(1600); await run(page, 3000);
  const r = await page.evaluate(() => ({ asked: window.SmoloCore.sfxAsked(), played: window.SmoloCore.sfxLog().length, intro: !!document.querySelector('.intro.first'), shown: !document.getElementById('scrim').hidden }));
  check('a first open' + (reduced ? ' with reduced motion' : '') + ': the opening runs and nothing plays or is asked to play before the first tap', r.asked.length === 0 && r.played === 0 && r.shown, r);
  await page.locator('#scrim [data-a="next"]').click(); await run(page, 400);
  await page.locator('#scrim [data-begin="fresh"]').click(); await run(page, 4000);
  check('and the first sound comes after a tap' + (reduced ? ' (reduced motion)' : ''), (await page.evaluate(() => window.SmoloCore.sfxAsked().length)) > 0);
  await ctx.close();
}

// ---------- on screen: sizes, one big thing per screen, no sentence at 13 px ----------
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 12, sessions: 12, streak: 3, best: 5, saves: 1, lastDone: '2026-12-06', did: { '2026-12-06': 1 }, goal: 'strong', goals: ['strong'], lv: L(1), tapHints: 5 };
const texts = page => page.evaluate(() => {
  const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode, txt = t.textContent.replace(/\s+/g, ' ').trim(), el = t.parentElement;
    if (!txt || !el || el.closest('svg,.mv-back,.bignum,script,style')) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const vh = el.closest('.vh'); if (vh && vh.getBoundingClientRect().width <= 1) continue;   // for screen readers only
    const r = el.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1 || r.bottom < 0 || r.top > innerHeight) continue;
    const cs = getComputedStyle(el); out.push({ fs: Math.round(parseFloat(cs.fontSize) * 10) / 10, words: txt.split(' ').length, txt: txt.slice(0, 48), id: el.id || el.className || el.tagName });
  }
  return out;
});
const okSize = fs => [13, 16, 22].includes(fs) || (fs >= 28 && fs <= 36) || (fs >= 88 && fs <= 128);
const screens = [];
async function look(name, page) { await page.waitForTimeout(450); screens.push({ name, t: await texts(page) }); }
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base }); await run(page, 600);
  await look('Today', page);
  for (const t of ['trail', 'stats', 'you']) { await page.locator('#nav [data-tab="' + t + '"]').click(); await run(page, 500); await look(t, page); }
  await page.locator('#nav [data-tab="today"]').click(); await run(page, 500);
  await page.locator('#weekBtn').click(); await run(page, 600); await look('the streak sheet', page);
  await page.keyboard.press('Escape'); await run(page, 500);
  await page.locator('#todayBtn').click(); await run(page, 600);
  if (await page.locator('#session [data-a="start"]').count()) await page.locator('#session [data-a="start"]').click();
  await run(page, 6000); await look('a move', page);
  await page.locator('#session [data-a="skip"]').click(); await run(page, 600); await look('the rest', page);
  await playThrough(page); await run(page, 1500); await look('the reward', page);
  await ctx.close(); }
{ const { ctx, page } = await open(URL, { follow: true }); await run(page, 800); await look('the welcome', page);
  await toQuestions(page); await run(page, 600); await look('a setup question', page); await ctx.close(); }
const bad = screens.flatMap(s => s.t.filter(x => !okSize(x.fs)).map(x => s.name + ': ' + x.fs + 'px "' + x.txt + '"'));
check('on every screen walked, text is 13, 16 or 22 px, or the headline or hero range', bad.length === 0, bad);
const big = screens.map(s => ({ name: s.name, n: [...new Set(s.t.filter(x => x.fs >= 28).map(x => x.id))] })).filter(s => s.n.length > 1);
check('at most one hero or headline on each screen', big.length === 0, big);
const small = screens.flatMap(s => s.t.filter(x => x.fs === 13 && x.words > 6).map(x => s.name + ': "' + x.txt + '"'));
check('no sentence at 13 px: anything over six words is at least 16', small.length === 0, small);
check('the walk reached every screen', screens.length === 10 && screens.every(s => s.t.length > 2), screens.map(s => s.name + ' ' + s.t.length));

// ---------- the pebble drop ----------
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base }); await run(page, 400);
  await page.locator('#todayBtn').click(); await run(page, 600);
  await playThrough(page); await page.locator('#session [data-a="feelsave"]').click(); await run(page, 200);
  /* 0.29.1: the pebble that drops is Smolo (claude/smolo-mover.md v5.1); the drop is the brand's: 360 ms falling from above, then the squash */
  const sq = await page.evaluate(() => {
    const a = document.getElementById('smA'), anims = a.getAnimations({ subtree: true }).filter(x => !x.animationName);
    const fall = anims.find(x => x.effect.getKeyframes().length === 2 && /translateY/.test(x.effect.getKeyframes()[0].transform || '')), sq = anims.find(x => /scale\(1\.09,\s*0?\.84\)/.test(x.effect.getKeyframes().map(k => k.transform).join()));
    if (!fall || !sq) return { at: window.SmoloCore.smolo().at, n: anims.length };
    const y = k => parseFloat((fall.effect.getKeyframes()[k].transform.match(/translateY\(([-\d.]+)px/) || [0, 0])[1]);
    return { fall: fall.effect.getTiming().duration, from: y(0) - y(1), squashAt: sq.effect.getTiming().delay, total: sq.effect.getTiming().delay + sq.effect.getTiming().duration, at: window.SmoloCore.smolo().at };
  });
  check('the drop: Smolo falls from above for 360 ms, squashes to 109 by 84 percent on landing and settles, 600 ms in all', sq && sq.fall === 360 && sq.from < -60 && sq.squashAt === 360 && sq.total === 600 && sq.at === 'reward', sq);
  await ctx.close(); }

// ---------- Smolo blinks ----------
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base });
  await page.evaluate(() => { window.__blinks = []; new MutationObserver(ms => ms.forEach(m => { if (m.target.classList.contains('blink') && !(m.oldValue || '').includes('blink')) window.__blinks.push(Date.now()); })).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true }); });
  for (let i = 0; i < 300; i++) await run(page, 100);
  const b = await page.evaluate(() => window.__blinks);
  const singles = b.filter((t, i) => i === 0 || t - b[i - 1] > 400), gaps = singles.slice(1).map((t, i) => t - singles[i]);
  const lines = await page.evaluate(() => { const g = document.querySelector('#tab-today .pl-smolo'); return g && g.querySelector('.pb-bl') ? g.querySelector('.pb-bl').getAttribute('d') : ''; });
  check('over 30 s on Today, Smolo blinks 4 to 10 times, at uneven gaps of 3 to 7 s', singles.length >= 4 && singles.length <= 10 && new Set(gaps).size === gaps.length && gaps.every(g => g >= 2900 && g <= 7200), { n: singles.length, gaps });
  check('a blink shows the locked blink lines', lines === 'M9.7 13.3h3.2M15.7 13.3h3.2', lines);
  await page.locator('#todayBtn').click(); await run(page, 600);
  await page.evaluate(() => { window.__blinks = []; });
  for (let i = 0; i < 150; i++) await run(page, 100);
  check('no blink during a workout', (await page.evaluate(() => window.__blinks)).length === 0);
  await ctx.close(); }

// ---------- reduced motion ----------
{ const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: base, reduced: true }); await run(page, 400);
  await page.locator('#weekBtn').click();
  const samples = [];
  for (let i = 0; i < 3; i++) { samples.push(await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); const cs = getComputedStyle(s); return [cs.transform, Math.round(+cs.opacity * 100) / 100]; })); await page.waitForTimeout(50); }
  check('reduced motion: a sheet fades in and does not move', samples.every(s => s[0] === 'none') && samples[0][1] < 1, samples);
  await page.keyboard.press('Escape'); await run(page, 300);
  await page.locator('#todayBtn').click(); await run(page, 600);
  if (await page.locator('#session [data-a="start"]').count()) await page.locator('#session [data-a="start"]').click();
  await run(page, 4000);
  const pose = () => page.evaluate(() => { const f = document.querySelector('#session .fig svg, #session svg.fig, #session .fig'); return f ? f.innerHTML : ''; });
  const p1 = await pose(); await run(page, 1600); const p2 = await pose();
  check('reduced motion: the move figure swaps poses within 1.6 s, so the move can still be followed', p1 && p2 && p1 !== p2);
  await ctx.close(); }
{ const { ctx, page } = await open(URL, { follow: true, intro: true, reduced: true });
  await page.waitForTimeout(200);
  const st = await page.evaluate(() => { const i = document.querySelector('.intro'); return i ? i.className : 'gone'; });
  check('reduced motion: the first opening shows its last frame at once', /\bstill\b/.test(st) && /\bfirst\b/.test(st), st);
  await ctx.close(); }

// ---------- the streak without a flame (build order 5.1) ----------
check('no element, class, path or word named flame, and no flicker, spark or ember keyframes', !/flame|swflick|swspark|swember/i.test(html));
{ const chip = async (opts, state) => { const { ctx, page } = await open(URL, Object.assign({ follow: true, program: true, dials: false, state }, opts)); await run(page, 500); await still(page, 300);   // the chip's color eases in on real time
    const c = await page.evaluate(() => { const el = document.getElementById('chipStreak'), cs = getComputedStyle(el), svg = el.querySelector('svg'), root = getComputedStyle(document.documentElement);
      return { cls: el.className, stones: svg ? svg.querySelectorAll('path').length + ':' + getComputedStyle(svg).fill : '', bg: cs.backgroundColor, ink: root.getPropertyValue('--ink').trim(), rail: root.getPropertyValue('--rail').trim(), acc: root.getPropertyValue('--accent').trim(), n: el.textContent.trim() }; });
    await ctx.close(); return c; };
  const hex = h => { const v = parseInt(h.replace('#', ''), 16); return 'rgb(' + (v >> 16) + ', ' + (v >> 8 & 255) + ', ' + (v & 255) + ')'; };
  const kept = await chip({ kept: true }, Object.assign({}, base, { lastDone: '2026-12-07', did: { '2026-12-06': 1, '2026-12-07': 1 }, streak: 4 }));
  const yet = await chip({ kept: true }, base);
  const risk = await chip({}, base);
  check('the streak line under the pile (0.31.0): three stones and "4-day streak"; kept today, the stones are ink', /\bkept\b/.test(kept.cls) && !/\brisk\b/.test(kept.cls) && kept.stones.endsWith(hex(kept.ink)) && kept.n === '4-day streak', kept);
  check('not yet today, the stones are in the rail color', !/\b(kept|risk)\b/.test(yet.cls) && yet.stones.endsWith(hex(yet.rail)), yet);
  check('on the last day it holds, the chip turns yellow with ink stones: the one yellow state', /\brisk\b/.test(risk.cls) && risk.bg === hex(risk.acc) && risk.stones.endsWith(hex(risk.ink)), risk);
}
{ const st = Object.assign({}, base, { lastDone: '2026-12-09', did: { '2026-12-07': 1, '2026-12-08': 1, '2026-12-09': 1 }, streak: 3 });   // a Wednesday, Monday to Wednesday kept
  const { ctx, page } = await open(URL, { kept: true, follow: true, program: true, dials: false, state: st, time: '2026-12-09T19:05:00' }); await run(page, 400);
  await page.locator('#tab-today').click({ position: { x: 5, y: 300 } }).catch(() => {}); await run(page, 100);   // a tap wakes the sound, so silence below is real
  const n0 = await page.evaluate(() => window.SmoloCore.sfxLog().length);
  await page.locator('#weekBtn').click(); await run(page, 100);
  const a = await page.evaluate(() => document.getAnimations().filter(x => x.animationName === 'stoneset').map(x => [x.effect.getTiming().iterations, Math.round(x.effect.getTiming().delay)]));
  await page.waitForTimeout(900);
  const left = await page.evaluate(() => document.getAnimations().filter(x => x.animationName === 'stoneset' && x.playState === 'running').length);
  const n1 = await page.evaluate(() => window.SmoloCore.sfxLog().length);
  check('the sheet: the kept days\' stones set down one after another, once, and never loop', a.length >= 2 && a.every(x => x[0] === 1) && a.map(x => x[1]).join() === a.map((x, i) => i * 60).join() && left === 0, { a, left });
  check('the streak sheet makes no sound', n1 === n0, [n0, n1]);
  await ctx.close(); }

check('no page errors', errors.length === 0, errors.slice(0, 5));
finish();
await browser.close();
