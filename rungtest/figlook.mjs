// Draw keyframes of figures side by side, to design a pose. Usage: node figlook.mjs out.png kf.json [char]
// kf.json: { rows: [ { id: 'stagsq' } | { front: true, gear: 'db1', kf: [ {hd:..}, ... ], label: 'new' } ] }
import { browser, open, run, still } from './lib6.mjs';
import fs from 'fs';
const URL = 'file:///home/claude/rung-web/dist-artifact/index.html';
const spec = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), ch = process.argv[4] || 'rio';
const { ctx, page } = await open(URL, { viewport: { width: 1280, height: 300 * spec.rows.length + 40 }, state: { v: 2, placed: true, based: true, rung: 8, goal: 'strong', char: ch } });
await run(page, 300);
await page.evaluate(({ spec, ch }) => {
  const C = window.RungCore; let h = '<div id="figlook" style="position:fixed;inset:0;z-index:999;background:#ECEDEA;padding:10px;overflow:auto">';
  spec.rows.forEach((r, ri) => {
    let id = r.id, kf;
    if (r.kf) { id = 'tmp' + ri; C.FIGS[id] = { ms: 2000, front: !!r.front, kf: r.kf }; kf = r.kf; } else kf = C.FIGS[id].kf;
    h += '<div style="display:flex;gap:8px;align-items:flex-end;height:290px;margin-bottom:8px"><b style="width:90px;font:700 14px Barlow">' + (r.label || id) + '</b>';
    if (r.flip) kf = kf.map(p => C.flipPose(p, C.FIGS[id].front, C.FIGS[id].mid));
    kf.forEach(p => { h += '<div style="width:270px;height:290px;background:#fff;border-radius:12px;display:flex">' + C.figMarkup(id, p, null, 'x', r.gear || null, { ch }) + '</div>'; });
    h += '</div>'; });
  document.body.insertAdjacentHTML('beforeend', h + '</div>');
  document.querySelectorAll('#figlook svg').forEach(s => { s.style.width = '100%'; s.style.height = '100%'; });
}, { spec, ch });
await still(page, 300); await page.screenshot({ path: process.argv[2] });
await browser.close();
