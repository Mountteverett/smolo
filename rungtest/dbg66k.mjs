import { browser, open, run } from './lib6.mjs';
import { SEED } from './daudit.mjs';
const { ctx, page } = await open('file:///home/claude/rung-web/dist-artifact/index.html', { follow: true, prep: true, viewport: { width: 390, height: 844 }, state: SEED });
await run(page, 600);
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.k-num')].map(e => { const out = [getComputedStyle(e).color]; let p = e; for (let k = 0; k < 5 && p; k++) { const cs = getComputedStyle(p); out.push(p.tagName + '.' + String(p.className.baseVal || p.className).split(' ')[0] + ':' + cs.backgroundColor + (cs.backgroundImage !== 'none' ? ' IMG' : '')); p = p.parentElement; } return e.textContent + ' ' + out.join(' | '); }).slice(0, 3))).slice(0, 900));
await ctx.close(); await browser.close();
