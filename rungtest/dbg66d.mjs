import { browser, open, run, still, errors } from './lib6.mjs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const { ctx, page } = await open(URL, { follow: true, viewport: { width: 390, height: 844 } });
await run(page, 2600);
console.log(await page.evaluate(() => ({ intro: !!document.getElementById('intro'), noIntro: window.__rungNoIntro, scrim: !document.getElementById('scrim').hidden, kind: document.getElementById('scrim').dataset.kind, pane: (document.querySelector('.ci-pane') || {}).innerHTML ? document.querySelector('.ci-pane').innerHTML.slice(0, 300) : null })), errors);
await ctx.close(); await browser.close();
