import { browser, open, run, still, errors } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const { ctx, page } = await open(URL, { follow: true, viewport: { width: 390, height: 844 } });
await run(page, 800);
await page.locator('.ci-pane [data-a="next"]').click(); await run(page, 450);
await page.locator('.ci-pane [data-begin="fresh"]').click(); await run(page, 1500);
console.log(errors, await page.evaluate(() => document.getElementById('sBody').innerHTML.slice(0, 200)));
await ctx.close(); await browser.close();
