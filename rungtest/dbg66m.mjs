import { browser, open, run, still, errors } from './lib6.mjs';
const base = { v: 2, placed: true, based: true, intensity: 1, rung: 0, xp: 0, streak: 0, sessions: 0, seenPlans: true, seenDials: true, lv: { push: 2, legs: 2, core: 2, cardio: 2 } };
const { page, ctx } = await open('file:///home/claude/rung-web/dist-artifact/index.html', { state: base });
await run(page, 300);
await page.locator('#mixBtn').click(); await run(page, 300);
console.log(JSON.stringify(await page.evaluate(() => ({ tList: !!document.getElementById('tList'), li: document.querySelectorAll('#tList li').length, mv: document.querySelectorAll('#tList .mvbtn').length, scrim: !document.getElementById('scrim').hidden, kind: document.getElementById('scrim').dataset.kind, text: (document.getElementById('tList') || {}).innerText }))).slice(0, 500), errors);
await still(page, 200); await page.screenshot({ path: 'out67/m-moves.png' });
await ctx.close(); await browser.close();
