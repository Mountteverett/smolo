// Cut the icon PNGs from the locked mark's SVGs (claude/smolo-mark.md): the master at 1024, 180 and 60, the small cut at 29, the 16 px drawing at 16.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const dir = '/home/claude/rung-web/icons/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
for (const [svg, size, out] of [['icon-main.svg', 1024, 'icon-1024.png'], ['icon-main.svg', 180, 'icon-180.png'], ['icon-main.svg', 60, 'icon-60.png'], ['icon-small.svg', 29, 'icon-29.png'], ['icon-16.svg', 16, 'icon-16.png'], ['icon-mono.svg', 1024, 'icon-mono-1024.png']]) {
  const ctx = await b.newContext({ viewport: { width: size, height: size }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.setContent('<body style="margin:0">' + fs.readFileSync(dir + svg, 'utf8').replace('<svg ', '<svg width="' + size + '" height="' + size + '" style="display:block" ') + '</body>');
  await p.screenshot({ path: dir + out, clip: { x: 0, y: 0, width: size, height: size } }); await ctx.close();
}
await b.close(); console.log(fs.readdirSync(dir).join(' '));
