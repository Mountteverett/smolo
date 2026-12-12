// Make "a save written by an earlier version": run the real old build as a new person would (setup, then one workout), and keep what it stored.
// Usage: node mkfix56.mjs <old build url> <version>
import { browser, open, run, still, playThrough, ls, errors } from './lib6.mjs';
import fs from 'node:fs';
const URL = process.argv[2], ver = process.argv[3];
const { ctx, page } = await open(URL, { follow: true });
const tap = async (sel, ms = 700) => { const l = page.locator(sel).first(); if (await l.count()) { await l.click({ timeout: 2500 }).catch(() => {}); await run(page, ms); await still(page, 450); return true; } return false; };
await tap('#scrim .charcard[data-c="rio"]', 900); await tap('#scrim [data-goal="strong"]', 900);
for (let k = 0; k < 5; k++) await tap('#scrim .opt[data-v="1"]', 700);
await tap('#scrim [data-a="next"]', 800); await tap('#scrim [data-mins="5"]', 1000); await tap('#scrim [data-a="later"]', 800) || await tap('#scrim [data-a="go"]', 800);
const placed = (await ls(page) || {}).placed; await tap('#todayBtn', 700);
let r = await playThrough(page, { maxFor: 4000 });
if (r === 'feelsave') { await tap('#session [data-a="feelsave"]', 2600); }
await tap('#session [data-a="close"]', 900);
const st = await ls(page);
fs.writeFileSync('fixtures/save-' + ver + '.json', JSON.stringify(st));
console.log(ver, 'placed', placed, 'play:', r, 'rung', st.rung, 'xp', st.xp, 'streak', st.streak, 'sessions', st.sessions, 'keys', Object.keys(st).length, errors.join(' | ') || 'no page errors');
await browser.close();
