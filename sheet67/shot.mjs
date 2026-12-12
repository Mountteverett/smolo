import { chromium } from '/home/claude/rungtest/node_modules/playwright-core/index.mjs';
const [,, inp, out, w, dsf] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: +(w || 1300), height: 900 }, deviceScaleFactor: +(dsf || 1) });
await p.goto('file://' + inp); await p.waitForTimeout(300); await p.evaluate(() => document.fonts && document.fonts.ready);
await p.screenshot({ path: out, fullPage: true }); await b.close();
