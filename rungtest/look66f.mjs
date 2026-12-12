// 0.26.0, build order version 3: a true first open. Promise, one question, the first move; then the reward's offer, the questions, the program.
import { browser, open, run, still, errors, playThrough } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const { ctx, page } = await open(URL, { follow: true, intro: true, viewport: { width: 390, height: 844 } });
let taps = 0, waited = 60;
const tap = async sel => { await page.locator(sel).first().click(); taps++; };
const wait = async ms => { await run(page, ms); waited += ms; };
const snap = async n => { await still(page, 350); await page.screenshot({ path: 'out67/f-' + n + '.png' }); };
// the opening: wait until it is gone
for (let k = 0; k < 40; k++) { if (!(await page.evaluate(() => !!document.getElementById('intro')))) break; await wait(100); }
const openMs = waited;
for (let k = 0; k < 30; k++) { if (await page.locator('.ci-pane [data-a="next"]').count()) break; await wait(100); }
await snap('1promise');
await tap('.ci-pane [data-a="next"]'); await wait(450); await snap('2question');
await tap('.ci-pane [data-begin="fresh"]'); await wait(300);
let first = null;
for (let k = 0; k < 60 && first == null; k++) { const st = await page.evaluate(() => { const s = document.getElementById('session'); if (s.hidden) return 'no session'; const b = document.querySelector('#session [data-a="start"]'); const run = document.querySelector('#sBody.running, #sBody.counting'); return b ? 'start' : (run ? 'move' : 'wait'); }); if (st === 'start') { await tap('#session [data-a="start"]'); } else if (st === 'move') { first = waited; } else { await wait(100); } }
console.log('taps to the first move', taps, '| app time ms: opening', openMs, 'total', first);
const info = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('rung.progress.v1')); return { lv: s.lv, soft: s.soft, setup: s.setup, placed: s.placed, based: s.based, name: (document.querySelector('#sBody .s-name') || {}).textContent }; });
console.log('state', JSON.stringify(info));
await wait(2500); await snap('3move');
let r = await playThrough(page); if (r === 'feelsave') { await page.locator('#session [data-a="feelsave"]').click(); await run(page, 60); }
await run(page, 2200); await snap('4reward');
console.log('reward text:', (await page.locator('#sBody').innerText()).replace(/\n+/g, ' | ').slice(0, 260), '| buttons:', (await page.locator('#sActions').innerText()).replace(/\n+/g, ' | '));
await page.locator('#session [data-a="ask"]').click(); await run(page, 700);
await page.locator('[data-goal="habit"]').click(); await run(page, 700); await snap('5goal');
await page.locator('.ci-pane [data-a="next"]').click(); await run(page, 500);
for (let q = 0; q < 5; q++) { await page.locator('.ci-pane [data-v="1"]').first().click(); await run(page, 650); }
await page.locator('.ci-pane [data-mins="5"]').click(); await run(page, 800); await snap('6program');
console.log('chips', await page.evaluate(() => [...document.querySelectorAll('#pgStrip .pg-chip')].map(c => c.textContent + (c.classList.contains('on') ? '' : '(off)')).join(' | ')));
await page.locator('.ci-pane [data-a="fin"]').click(); await run(page, 600); await snap('7tests');
console.log('sheet:', (await page.locator('#scrim .sheet').innerText()).replace(/\n+/g, ' | ').slice(0, 200));
await page.locator('#scrim [data-a="x"]').click(); await run(page, 500); await snap('8today');
console.log('state after', JSON.stringify(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('rung.progress.v1')); return { lv: s.lv, soft: s.soft, setup: s.setup, based: s.based, rung: s.rung, goals: s.goals, mins: s.tune.mins, xpChip: !document.getElementById('chipXp').hidden }; })), 'errors', errors);
await ctx.close(); await browser.close();
