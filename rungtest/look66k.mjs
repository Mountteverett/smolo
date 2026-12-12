import { browser, open, run, still } from './lib6.mjs';
import { SEED } from './daudit.mjs';
const { ctx, page } = await open('file:///home/claude/rung-web/dist-artifact/index.html', { follow: true, prep: true, viewport: { width: 390, height: 844 }, state: SEED });
await run(page, 600); await still(page, 300); await page.screenshot({ path: 'out67/k-dials.png' });
await page.locator('#nav [data-tab="you"]').click(); await run(page, 500); await still(page, 300); await page.screenshot({ path: 'out67/k-you.png', fullPage: false });
await page.locator('#nav [data-tab="stats"]').click(); await run(page, 500); await still(page, 300); await page.screenshot({ path: 'out67/k-stats.png' });
await ctx.close(); await browser.close();
