// 0.26.0 slice D: a true first open, walked through setup to the first move. Counts taps and the app's own waiting time.
import { browser, open, run, still, errors } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const { ctx, page } = await open(URL, { follow: true, viewport: { width: 390, height: 844 } });
let taps = 0, waited = 60;
const tap = async sel => { await page.locator(sel).first().click(); taps++; };
const wait = async ms => { await run(page, ms); waited += ms; };
const snap = async n => { await still(page, 350); await page.screenshot({ path: 'out67/d-' + n + '.png' }); };
await wait(2600); await snap('1promise');
await tap('.ci-pane [data-a="next"]'); await wait(500); 
await tap('[data-goal="strong"]'); await wait(200); await snap('2goal');
await wait(500); await tap('.ci-pane [data-a="next"]'); await wait(500);
for (let q = 0; q < 5; q++) { if (q === 1) await snap('3question'); await tap('.ci-pane [data-v="' + (q === 4 ? 1 : 1) + '"]'); await wait(600); }
await snap('4length');
await tap('.ci-pane [data-mins="3"]'); await wait(700); await snap('5program');
console.log('chips', await page.evaluate(() => [...document.querySelectorAll('#pgStrip .pg-chip')].map(c => c.textContent + (c.classList.contains('on') ? '' : '(off)')).join(' | ')));
await tap('.ci-pane .btn[data-a="begin"]'); await wait(400);
let first = null;
for (let k = 0; k < 40 && first == null; k++) { const st = await page.evaluate(() => { const s = document.getElementById('session'); if (s.hidden) return 'no session'; const b = document.querySelector('#session [data-a="start"]'); const d = document.querySelector('#doseN'); return b ? 'start' : (d ? 'move ' + d.textContent : 'wait'); }); if (st === 'start') { await tap('#session [data-a="start"]'); } else if (/^move/.test(st)) { first = st; } else { await wait(300); } }
await wait(3600); await snap('6firstmove');
console.log('taps', taps, 'app waiting ms', waited, 'first', first, 'errors', errors);
await ctx.close(); await browser.close();
