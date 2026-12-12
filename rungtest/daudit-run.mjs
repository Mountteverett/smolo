// Run the design audit tour and print a sorted report. Usage: node daudit-run.mjs [url] [light|dark|both]
import { browser, errors } from './lib6.mjs';
import { tour, newAcc } from './daudit.mjs';
import fs from 'node:fs';
const URL = process.argv[2] || 'file:///home/claude/rung-web/dist-artifact/index.html', which = process.argv[3] || 'both';
const acc = newAcc();
if (which !== 'dark') await tour(URL, acc, {});
if (which !== 'light') await tour(URL, acc, { dark: true });
const taps = [...acc.taps.values()], texts = [...acc.texts.values()];
const small = taps.filter(t => !t.ok), nopress = taps.filter(t => !t.press);
const low = texts.filter(t => t.ratio < t.need && !t.dis), tiny = texts.filter(t => t.fs < 12.99);
const fams = {}; for (const t of texts) fams[t.fam] = (fams[t.fam] || 0) + 1;
const wts = {}; for (const t of texts) { const k = t.fam + ' ' + t.w; wts[k] = (wts[k] || 0) + 1; }
console.log('STOPS', acc.stops.length); console.log(acc.stops.join('\n'));
console.log('\nTOUR ERRORS', acc.errors.length, acc.errors.join('\n'));
console.log('\nPAGE ERRORS', errors.length, errors.slice(0, 10).join('\n'));
console.log('\nFAMILIES', JSON.stringify(fams)); console.log('WEIGHTS', JSON.stringify(wts));
console.log('\nTAPS', taps.length, 'UNDER 44:', small.length);
for (const t of small.sort((a, b) => Math.min(a.w, a.h) - Math.min(b.w, b.h))) console.log('  ' + t.w + 'x' + t.h + '  ' + t.d + '  in ' + t.at + '  "' + t.t + '"  @' + t.stop);
console.log('\nNO PRESSED STATE:', nopress.length); const np = {}; for (const t of nopress) { const k = t.d.replace(/\[data-(a|tab|open|step|d|set)=[^\]]*\]/g, '[data-$1]').replace(/#[\w-]+/, ''); (np[k] = np[k] || []).push(t); } for (const k of Object.keys(np).sort((a, b) => np[b].length - np[a].length)) console.log('  ' + np[k].length + '× ' + k + '   e.g. ' + np[k][0].d + ' "' + np[k][0].t + '" @' + np[k][0].stop);
console.log('\nTEXTS', texts.length, 'LOW CONTRAST:', low.length);
const lg = {}; for (const t of low) { const k = t.theme + ' ' + t.fg + ' on ' + t.bg + ' need ' + t.need; (lg[k] = lg[k] || []).push(t); }
for (const k of Object.keys(lg).sort((a, b) => lg[b].length - lg[a].length)) console.log('  ' + lg[k].length + '× ' + k + ' = ' + lg[k][0].ratio + '   e.g. ' + lg[k].slice(0, 3).map(t => t.d + ' "' + t.t + '" ' + t.fs + 'px op' + t.op + ' @' + t.stop).join(' ; '));
console.log('\nUNDER 13px:', tiny.length); const tg = {}; for (const t of tiny) { const k = t.fs + 'px ' + t.d.replace(/#[\w-]+/, ''); (tg[k] = tg[k] || []).push(t); } for (const k of Object.keys(tg).sort()) console.log('  ' + tg[k].length + '× ' + k + '   e.g. "' + tg[k][0].t + '" @' + tg[k][0].stop + (tg[k][0].svg ? ' (svg)' : ''));
console.log('\nEMOJI', acc.emoji.size, [...acc.emoji.values()].slice(0, 20).map(e => e.e + ' ' + e.d + ' "' + e.t + '" @' + e.stop).join('\n'));
fs.writeFileSync('/home/claude/rungtest/daudit-last.json', JSON.stringify({ taps, texts, emoji: [...acc.emoji.values()], stops: acc.stops, errors: acc.errors }));
await browser.close();
