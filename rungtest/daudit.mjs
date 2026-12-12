// Design audit: walk every screen of Rung and measure what the rung-design-rules checks ask for.
// collect() runs in the page at each stop; tour() drives the app to each stop. design.mjs turns the result into PASS/FAIL lines.
import { open, run, still, playThrough } from './lib6.mjs';

export const VP = { width: 390, height: 844 };

// Runs in the page. Returns what is on screen now: tappable things with their sizes, text with its colors, fonts, emoji.
const COLLECT = () => {
  const cs = el => getComputedStyle(el);
  const rendered = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = cs(e); if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return false; } const r = el.getBoundingClientRect(); return r.width > 0.5 && r.height > 0.5; };
  const opacityOf = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(cs(e).opacity || '1'); return o; };
  const parse = c => { if (!c) return null; let m = c.match(/^rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; } m = c.match(/^color\(srgb ([^)]+)\)/); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; } return null; };
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const desc = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; const cl = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 3); if (cl.length) s += '.' + cl.join('.'); for (const a of ['data-a', 'data-tab', 'data-open', 'data-step', 'data-d', 'data-set']) if (el.hasAttribute && el.hasAttribute(a)) s += '[' + a + '=' + el.getAttribute(a) + ']'; return s; };
  const where = el => { const p = []; for (let e = el.parentElement; e && p.length < 2; e = e.parentElement) if (e.id) p.push('#' + e.id); return p.reverse().join(' '); };
  // the solid colors behind an element: nearest ancestors' fills, composited down to the first opaque one. A gradient gives each of its stops.
  const backs = el => { const layers = []; let grads = null; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { if (!(e instanceof HTMLElement)) continue; const s = cs(e); if (s.backgroundImage && s.backgroundImage.includes('gradient')) { grads = (s.backgroundImage.match(/rgba?\([^)]+\)|color\(srgb [^)]+\)/g) || []).map(parse).filter(Boolean); break; } const c = parse(s.backgroundColor); if (c && c.a > 0.004) { layers.push(c); if (c.a > 0.996) break; } }
    const bases = grads && grads.length ? grads : [null]; return bases.map(g => { let base = g ? Object.assign({}, g) : null; if (base && base.a < 0.996) base = over(base, { r: 255, g: 255, b: 255, a: 1 }); let i = layers.length - 1; if (!base) { if (i >= 0 && layers[i].a > 0.996) { base = layers[i]; i--; } else base = { r: 255, g: 255, b: 255, a: 1 }; } for (; i >= 0; i--) base = over(layers[i], base); return base; }); };
  const onTop = (el, x, y) => { if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return null; const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); };
  const out = { taps: [], texts: [], emoji: [] };
  // pressed states: every selector in the styles that carries :active, with :active taken off
  // A rule "L:active R" gives el a pressed look when el or an ancestor matches L (a press reaches every ancestor) and, if R names something inside, that thing exists.
  const splitTop = s => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; else if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(x => x.trim()).filter(Boolean); };
  const act = []; const walk = rules => { for (const r of rules) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.selectorText && r.selectorText.includes(':active')) for (const part of splitTop(r.selectorText)) { const i = part.lastIndexOf(':active'); if (i > 0) act.push([part.slice(0, i).replace(/:active/g, ''), part.slice(i + 7)]); } } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (e) {} }
  const pressed = el => act.some(([l, r]) => { try { const a = el.closest(l); if (!a) return false; if (!r.trim() || /^[:.\[]/.test(r)) return !r.trim() || /^::?/.test(r) ? true : a.matches(l + r); return !!a.querySelector(':scope' + r); } catch (e) { return false; } });
  const roles = /^(button|slider|switch|tab|radio|checkbox|link|option|menuitem)$/;
  for (const el of document.querySelectorAll('body *')) {
    const t = el.tagName; if (t === 'SCRIPT' || t === 'STYLE') continue;
    const field = t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA';   // a field shows focus, not a press
    const inter = t === 'BUTTON' || (t === 'A' && el.hasAttribute('href')) || field || roles.test(el.getAttribute('role') || '') || (cs(el).cursor === 'pointer' && !(el.parentElement && cs(el.parentElement).cursor === 'pointer'));
    if (!inter || !rendered(el) || opacityOf(el) < 0.1) continue;
    if (cs(el).pointerEvents === 'none') continue;
    let r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) { try { el.scrollIntoView({ block: 'center', inline: 'center' }); } catch (e) {} r = el.getBoundingClientRect(); }
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const top = onTop(el, cx, cy);
    if (top === false) continue;   // something else is over it (a sheet): it is measured at its own stop
    let w = r.width, h = r.height, grown = false;
    // a 44 box centered on the shape runs from -22 to just under +22; hit tests round to whole pixels, so probe one pixel inside each edge
    if (top && (w < 44 || h < 44)) { const okx = w >= 44 || (onTop(el, cx - 21, cy) && onTop(el, cx + 21, cy)), oky = h >= 44 || (onTop(el, cx, cy - 21) && onTop(el, cx, cy + 21)); if (okx && oky) grown = true; }
    out.taps.push({ d: desc(el), at: where(el), t: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 26), w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10, ok: (w >= 44 && h >= 44) || grown, seen: top === true, press: field || pressed(el), dis: !!el.disabled || el.getAttribute('aria-disabled') === 'true' });
  }
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const rg = document.createRange();
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const txt = n.nodeValue.replace(/\s+/g, ' ').trim(); if (!txt) continue; const p = n.parentElement; if (!p) continue; const tag = p.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TITLE' || tag === 'NOSCRIPT' || tag === 'OPTION') continue;
    if (!rendered(p)) continue; rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if (p.closest('.vh')) continue; const s = cs(p); if (s.clip && /rect\(0px,? 0px,? 0px,? 0px\)|rect\(1px/.test(s.clip)) continue;
    const op = opacityOf(p); if (op < 0.12) continue;
    const mid = [r.left + r.width / 2, r.top + r.height / 2]; if (mid[0] >= 0 && mid[1] >= 0 && mid[0] < innerWidth && mid[1] < innerHeight) { const h = document.elementFromPoint(mid[0], mid[1]); if (h && !(h === p || p.contains(h) || h.contains(p))) continue; }
    const svg = p instanceof SVGElement; let fs = parseFloat(s.fontSize); if (svg && p.getScreenCTM) { const m = p.getScreenCTM(); if (m) fs *= Math.sqrt(m.a * m.a + m.b * m.b); }
    const em = txt.match(/\p{Extended_Pictographic}/gu); if (em) out.emoji.push({ d: desc(p), t: txt.slice(0, 30), e: em.join('') });
    let fg = parse(svg ? s.fill : (s.webkitTextFillColor && s.webkitTextFillColor !== s.color ? s.webkitTextFillColor : s.color)); if (!fg) continue;
    const weight = parseInt(s.fontWeight, 10) || 400, need = (fs >= 24 || (fs >= 18.66 && weight >= 700)) ? 3 : 4.5;
    let worst = 99, wb = null; for (const b of backs(svg ? (p.closest('svg') || p).parentElement || p : p)) { const f = over({ r: fg.r, g: fg.g, b: fg.b, a: fg.a * op }, b); const q = ratio(f, b); if (q < worst) { worst = q; wb = b; } }
    const dis = !!p.closest('[disabled],[aria-disabled="true"]');
    out.texts.push({ d: desc(p), at: where(p), t: txt.slice(0, 28), fs: Math.round(fs * 100) / 100, w: weight, fam: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), fg: hex(over({ r: fg.r, g: fg.g, b: fg.b, a: fg.a * op }, wb)), bg: hex(wb), ratio: Math.round(worst * 100) / 100, need, svg, dis, op: Math.round(op * 100) / 100 });
  }
  return out;
};

export function newAcc() { return { taps: new Map(), texts: new Map(), emoji: new Map(), stops: [], errors: [] }; }
export async function collect(page, stop, acc, theme) {
  await still(page, 420);
  // an entrance still playing would be measured half-faded: wait until every animation that ends has ended (loops, like the figures, never do)
  for (let i = 0; i < 16; i++) { const busy = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && a.effect.getComputedTiming().endTime < 20000).length).catch(() => 0); if (!busy) break; await still(page, 220); }
  let r; try { r = await page.evaluate(COLLECT); } catch (e) { acc.errors.push(stop + ': ' + e.message.split('\n')[0]); return; }
  acc.stops.push(theme + ' ' + stop + ' (' + r.taps.length + ' taps, ' + r.texts.length + ' texts)');
  // since 0.25.4 the copy suite rides the same walk: it reads every word at every stop
  if (acc.also) { try { await acc.also(page, stop, theme); } catch (e) { acc.errors.push(stop + ' (also): ' + e.message.split('\n')[0]); } }
  for (const t of r.taps) { const k = t.d + '|' + t.at + '|' + t.w + 'x' + t.h; if (!acc.taps.has(k)) acc.taps.set(k, Object.assign({ stop, theme }, t)); else if (t.seen) acc.taps.get(k).seen = true; }
  for (const t of r.texts) { const k = theme + '|' + t.d + '|' + t.at + '|' + t.fs + '|' + t.fg + '|' + t.bg; if (!acc.texts.has(k)) acc.texts.set(k, Object.assign({ stop, theme }, t)); }
  for (const t of r.emoji) acc.emoji.set(t.d + t.t, Object.assign({ stop }, t));
}

const shut = async page => { for (let i = 0; i < 4; i++) { if (await page.evaluate(() => document.getElementById('scrim').hidden)) return true; const x = page.locator('#scrim [data-a="x"]'); if (await x.count()) await x.first().click({ timeout: 1500 }).catch(() => {}); else { await page.keyboard.press('Escape'); await run(page, 150); if (!(await page.evaluate(() => document.getElementById('scrim').hidden))) await page.mouse.click(195, 16); } await run(page, 450); await still(page, 120); } return page.evaluate(() => document.getElementById('scrim').hidden); };
const sheetUp = page => page.evaluate(() => !document.getElementById('scrim').hidden);
const tap = async (page, sel, ms = 350) => { const l = page.locator(sel).first(); if (!(await l.count())) return false; try { await l.scrollIntoViewIfNeeded({ timeout: 1200 }); await l.click({ timeout: 1800 }); } catch (e) { return false; } await run(page, ms); return true; };
const L = n => ({ push: n, legs: n, core: n, cardio: n });
export const SEED = { v: 2, placed: true, based: true, intensity: 1, rung: 12, streak: 4, best: 6, saves: 1, lastDone: '2026-12-06', xpByDate: { '2026-12-01': 60, '2026-12-03': 90, '2026-12-04': 70, '2026-12-05': 70, '2026-12-06': 90 }, xp: 860, sessions: 12, seenPlans: true, seenDials: true, goal: 'strong', char: 'rio', lv: L(2), aim: 7, pb: { pushup: 14, plank: 50, wallsit: 60 }, base: { pushup: 9, plank: 35 } };

// Open a sheet from each control in a container, measure it, close it.
async function sheetsFrom(page, acc, theme, tag, container, skip) {
  const keys = await page.evaluate(([c, sk]) => [...new Set([...document.querySelectorAll(c + ' [data-a]')].map(b => b.dataset.a))].filter(a => !sk.includes(a)), [container, skip]);
  for (const a of keys) {
    if (!(await tap(page, container + ' [data-a="' + a + '"]'))) continue;
    if (await sheetUp(page)) { await collect(page, tag + ': sheet ' + a, acc, theme); const sub = await page.evaluate(() => [...document.querySelectorAll('#scrim .sheet')].length);
      // a sheet with pages: look at the lower half too
      await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); if (s) s.scrollTop = s.scrollHeight; }); await run(page, 120); await collect(page, tag + ': sheet ' + a + ' (lower)', acc, theme);
      if (!(await shut(page))) { acc.errors.push(tag + ': sheet ' + a + ' would not close'); return false; } }
  }
  return true;
}

export async function tour(url, acc, opts = {}) {
  const theme = opts.dark ? 'dark' : 'light'; const base = { viewport: VP, dark: !!opts.dark, reduced: !!opts.reduced };
  const safe = async (name, fn) => { try { await fn(); } catch (e) { acc.errors.push(theme + ' ' + name + ': ' + e.message.split('\n')[0].slice(0, 160)); } };
  // 1. first open: the setup, start to finish
  await safe('setup', async () => { const { ctx, page } = await open(url, Object.assign({ follow: true }, base));
    // since 0.26.0: the promise, then one question, then the first workout
    await collect(page, 'setup: promise', acc, theme);
    await tap(page, '#scrim [data-a="next"]', 700); await collect(page, 'setup: the one question', acc, theme);
    await ctx.close(); });
  // 1b. the rest of the questions, as they open once the first pebble has dropped (a save with one pebble, today done, the questions owed)
  await safe('questions', async () => { const { ctx, page } = await open(url, Object.assign({ follow: true, dials: false, prep: true, program: true, state: Object.assign({}, SEED, { rung: 1, sessions: 1, based: false, setup: 2, soft: true, goals: [], goal: null, pb: {}, lastDone: '2026-12-07', xpByDate: { '2026-12-07': 30 } }) }, base));
    await run(page, 600); await tap(page, '#lvChip', 800); await collect(page, 'setup: goal', acc, theme);
    await tap(page, '#scrim [data-goal="strong"]', 700); await tap(page, '#scrim [data-goal="stress"]', 400); await collect(page, 'setup: goals picked', acc, theme);
    await tap(page, '#scrim [data-a="next"]', 900); await collect(page, 'setup: question', acc, theme);
    for (let k = 0; k < 5; k++) await tap(page, '#scrim .opt[data-v="1"]', 700);
    await collect(page, 'setup: minutes', acc, theme);
    await tap(page, '#scrim [data-mins="10"]', 1000); await collect(page, 'setup: your program', acc, theme);
    await tap(page, '#scrim [data-a="fin"]', 800); await collect(page, 'setup: the tests offer', acc, theme);
    await tap(page, '#scrim [data-a="go"]', 800); await collect(page, 'setup: where you are', acc, theme);
    if (await tap(page, '#scrim [data-test]', 600)) { await collect(page, 'setup: a test', acc, theme); }
    await ctx.close(); });
  // 2. on the program: Today, the top bar, every tab, every sheet
  await safe('program', async () => { const { ctx, page } = await open(url, Object.assign({ follow: true, dials: false, prep: true, program: true, state: SEED }, base));
    await run(page, 600); await collect(page, 'today: program', acc, theme);
    for (const id of ['chipStreak', 'chipXp', 'lvChip', 'progBtn', 'weekBtn', 'todayCard', 'tEnds', 'musicBtn', 'mixBtn', 'brand']) { if (await tap(page, '#' + id)) { if (await sheetUp(page)) { await collect(page, 'today: sheet from #' + id, acc, theme); await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'today: sheet from #' + id + ' (lower)', acc, theme); await shut(page); } else await collect(page, 'today: after #' + id, acc, theme); } }
    await tap(page, '#nav [data-tab="today"]');
    await page.evaluate(() => { const s = document.getElementById('todayScroll'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'today: program (lower)', acc, theme);
    await tap(page, '#nav [data-tab="ladder"]', 500); await collect(page, 'ladder', acc, theme);
    if (await tap(page, '#ladder .trw.done')) { if (await sheetUp(page)) { await collect(page, 'ladder: rung sheet', acc, theme); await shut(page); } }
    await page.evaluate(() => { const s = document.getElementById('ladderScroll'); if (s) s.scrollTop = 0; }); await collect(page, 'ladder (top)', acc, theme);
    await tap(page, '#nav [data-tab="league"]', 500); await collect(page, 'league', acc, theme); await sheetsFrom(page, acc, theme, 'league', '#tab-league', ['share']);
    await page.evaluate(() => { const s = document.querySelector('#tab-league .scroll'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'league (lower)', acc, theme);
    await tap(page, '#nav [data-tab="stats"]', 500); await collect(page, 'stats', acc, theme);
    if (await tap(page, '#stQ')) { if (await sheetUp(page)) { await collect(page, 'stats: sheet #stQ', acc, theme); await shut(page); } }
    if (await tap(page, '#stats [data-test="plank"]')) { if (await sheetUp(page)) { await collect(page, 'stats: test sheet', acc, theme); await shut(page); } else { await collect(page, 'stats: test running', acc, theme); await tap(page, '#sQuit'); if (await sheetUp(page)) { await collect(page, 'leave sheet (test)', acc, theme); await tap(page, '#scrim [data-a="leave"]', 600); } } }
    await tap(page, '#nav [data-tab="stats"]', 300); await page.evaluate(() => { const s = document.querySelector('#tab-stats .scroll'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'stats (lower)', acc, theme);
    await tap(page, '#nav [data-tab="you"]', 500) || await tap(page, '#buddy', 500); await collect(page, 'you', acc, theme);
    await page.evaluate(() => { const s = document.querySelector('#tab-you .scroll'); if (s) s.scrollTop = s.scrollHeight / 2; }); await collect(page, 'you (middle)', acc, theme);
    await page.evaluate(() => { const s = document.querySelector('#tab-you .scroll'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'you (lower)', acc, theme);
    await sheetsFrom(page, acc, theme, 'you', '#tab-you', ['reset', 'restore', 'share', 'copy', 'usage']);
    if (await tap(page, '#you .fav')) { if (await sheetUp(page)) { await collect(page, 'favorite: sheet', acc, theme); await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'favorite: sheet (lower)', acc, theme);
      if (await tap(page, '#scrim [data-a="go"],#scrim [data-a="start"]', 900)) { await run(page, 2500); await collect(page, 'favorite: first move', acc, theme); await run(page, 52000); await collect(page, 'favorite: second of the pair', acc, theme); await tap(page, '#sQuit'); if (await sheetUp(page)) { await collect(page, 'favorite: leave sheet', acc, theme); await tap(page, '#scrim [data-a="leave"]', 600); } } } }
    await ctx.close(); });
  // 3. customizing: dials and their sheets
  await safe('custom', async () => { const { ctx, page } = await open(url, Object.assign({ follow: true, prep: true, state: SEED }, base));
    await run(page, 600); await collect(page, 'today: custom', acc, theme);
    for (const d of ['focus', 'gear', 'style', 'time', 'level']) if (await tap(page, '.tile[data-open="' + d + '"]')) { if (await sheetUp(page)) { await collect(page, 'today: dial ' + d, acc, theme); await shut(page); } }
    for (const id of ['mixBtn', 'musicBtn', 'tEnds', 'tuneRow', 'nwAdj', 'nwMoves', 'nwMusic', 'modeBack']) if (await tap(page, '#' + id)) { if (await sheetUp(page)) { await collect(page, 'custom: sheet from #' + id, acc, theme); await page.evaluate(() => { const s = document.querySelector('#scrim .sheet'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'custom: sheet from #' + id + ' (lower)', acc, theme); await shut(page); } else await collect(page, 'custom: after #' + id, acc, theme); }
    await page.evaluate(() => { const s = document.getElementById('todayScroll'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'today: custom (lower)', acc, theme);
    await ctx.close(); });
  // 4. a workout the way a new person gets it: the app counts, an Advanced push day so max sets show
  await safe('workout', async () => { const { ctx, page } = await open(url, Object.assign({ follow: true, prep: true, program: true, dials: false, state: Object.assign({}, SEED, { lv: L(3) }) }, base));
    await run(page, 500); await tap(page, '#todayBtn', 700); await collect(page, 'workout: start', acc, theme);
    const seen = new Set(), held = { move: false, rest: false };
    for (let g = 0; g < 260; g++) {
      const st = await page.evaluate(() => { const s = document.getElementById('session'); if (s.hidden) return null; const q = x => s.querySelector(x); return { acts: [...s.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(','), eye: ((q('.eyebrow') || {}).textContent || '').replace(/\d+/g, 'N').slice(0, 20), card: (q('.card.show,.bcard.show') || {}).className || '', eff: !!q('#effort:not([hidden])'), rest: s.className }; });
      if (!st) break; const sig = st.acts + '|' + st.rest + '|' + st.eff + '|' + (st.card ? 'card' : '');
      if (!seen.has(sig)) { seen.add(sig); await collect(page, 'workout: ' + (st.acts || 'running') + ' ' + st.rest.replace(/\s+/g, '.').slice(0, 40), acc, theme);
        if (seen.size === 3) { if (await tap(page, '#session [data-a="list"]')) { if (await sheetUp(page)) { await collect(page, 'workout: list sheet', acc, theme); await shut(page); } } if (await tap(page, '#sQuit')) { if (await sheetUp(page)) { await collect(page, 'workout: leave sheet', acc, theme); await shut(page); } } } }
      const a = st.acts.split(',');
      // since 0.25.1 a workout is held by a tap on the screen: collect a held move and a held rest once each
      const isRest = a.includes('skiprest'), going = a.includes('skip') && !['start', 'done', 'maxdone', 'counted', 'savecount'].some(x => a.includes(x));
      if ((going && !held.move) || (isRest && !held.rest)) { await run(page, 400); await page.mouse.click(195, 300); await run(page, 500);
        if (await page.evaluate(() => document.getElementById('session').classList.contains('paused'))) { held[isRest ? 'rest' : 'move'] = true; await collect(page, 'workout: ' + (isRest ? 'rest ' : '') + 'paused', acc, theme); await page.mouse.click(195, 300); await run(page, 500); } }
      if (a.includes('feelsave')) { await tap(page, '#session [data-a="feelsave"]', 2600); await collect(page, 'workout: reward', acc, theme); await page.evaluate(() => { const s = document.querySelector('#session .scroll,#sBody'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'workout: reward (lower)', acc, theme); await tap(page, '#session [data-a="close"]', 900); await collect(page, 'today: done for the day', acc, theme); break; }
      if (a.includes('close')) { await tap(page, '#session [data-a="close"]', 900); break; }
      if (a.includes('maxdone')) { await run(page, 9000); await tap(page, '#session [data-a="maxdone"]', 300); }
      else if (a.includes('start')) { await tap(page, '#session [data-a="start"]', 1500); }
      else if (a.includes('skiprest')) { await run(page, 2500); await tap(page, '#session [data-a="skiprest"]', 300); }
      else if (a.includes('done') && !a.includes('pause')) { await run(page, 3000); await tap(page, '#session [data-a="done"]', 300); }
      else if (a.includes('counted')) { await tap(page, '#session [data-a="counted"]', 300); }
      else if (a.includes('savecount')) { await tap(page, '#session [data-a="plus5"]', 200); await tap(page, '#session [data-a="savecount"]', 300); }
      else if (a.includes('more') && a.includes('next')) { await tap(page, '#session [data-a="next"]', 500); }
      else await run(page, 2500);
    }
    await ctx.close(); });
  // 5. the same workout, tapping "done" yourself (a supported setting): the self-count screens
  await safe('workout self-count', async () => { const { ctx, page } = await open(url, Object.assign({ prep: true, program: true, dials: false, state: Object.assign({}, SEED, { lv: L(3) }) }, base));
    await run(page, 500); await tap(page, '#todayBtn', 700); const seen = new Set();
    for (let g = 0; g < 120; g++) { const acts = await page.evaluate(() => document.getElementById('session').hidden ? null : [...document.querySelectorAll('#sActions [data-a]')].map(b => b.dataset.a).join(',')); if (acts === null) break; if (!seen.has(acts)) { seen.add(acts); await collect(page, 'self-count: ' + (acts || 'running'), acc, theme); } const a = acts.split(',');
      if (a.includes('feelsave')) { await tap(page, '#session [data-a="feelsave"]', 2600); await collect(page, 'self-count: reward', acc, theme); await page.evaluate(() => { const s = document.querySelector('#sBody'); if (s) s.scrollTop = s.scrollHeight; }); await collect(page, 'self-count: reward (lower)', acc, theme); await tap(page, '#session [data-a="close"]', 900); await collect(page, 'today: done for the day', acc, theme); break; }
      if (a.includes('close')) break; if (a.includes('maxdone')) { await run(page, 6000); await tap(page, '#session [data-a="maxdone"]', 300); } else if (a.includes('start')) await tap(page, '#session [data-a="start"]', 3400); else if (a.includes('stophold')) { await run(page, 8000); await tap(page, '#session [data-a="stophold"]', 300); } else if (a.includes('done')) { await run(page, 3000); await tap(page, '#session [data-a="done"]', 300); } else if (a.includes('counted')) await tap(page, '#session [data-a="counted"]', 300); else if (a.includes('savecount')) { await tap(page, '#session [data-a="plus5"]', 200); await tap(page, '#session [data-a="savecount"]', 300); } else if (a.includes('skiprest')) await tap(page, '#session [data-a="skiprest"]', 300); else await run(page, 2500); }
    await ctx.close(); });
  // 6. back after days away with the streak broken, and the sheets that ask before they act
  await safe('away', async () => { const { ctx, page } = await open(url, Object.assign({ follow: true, dials: false, prep: true, program: true, state: Object.assign({}, SEED, { lastDone: '2026-12-03', streak: 5, saves: 1 }) }, base));
    await run(page, 600); await collect(page, 'today: back after four days', acc, theme);
    if (await tap(page, '#chipStreak')) { if (await sheetUp(page)) { await collect(page, 'away: streak sheet', acc, theme); if (await tap(page, '#scrim [data-a="repair"]')) await collect(page, 'away: repair', acc, theme); await shut(page); } }
    await tap(page, '#nav [data-tab="you"]', 500) || await tap(page, '#buddy', 500);
    if (await tap(page, '#you [data-a="reset"]')) { if (await sheetUp(page)) { await collect(page, 'you: sheet reset', acc, theme); await shut(page); } }
    await ctx.close(); });
}
