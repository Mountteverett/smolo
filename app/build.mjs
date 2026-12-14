// Builds the single-file app into dist/.
// Settings come from the environment, then from .env (the environment wins). Nothing here is required:
// with no PostHog settings the build still succeeds and the app runs with usage analytics off.
//
//   node build.mjs                    the web build, with usage analytics if POSTHOG_* are set   -> dist/index.html
//   node build.mjs --target=artifact  the Claude artifact build, usage analytics always off      -> dist-artifact/index.html
//   --voice=a                         carry one voice's spoken calls (voice/a/*.m4a; kept out of git). Without it the app has no voice.
//   --out=path                        write somewhere else (the voice test builds its own copy this way)
//   node build.mjs --target=moved     the old Claude link's one screen, pointing to the new address -> dist-moved/index.html
import {readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const arg = process.argv.slice(2).find(a => a.startsWith('--target='));
const target = arg ? arg.split('=')[1] : 'web';
const opt = name => ((process.argv.slice(2).find(a => a.startsWith('--' + name + '=')) || '').split('=')[1] || '');
const voice = opt('voice').toLowerCase(), outOpt = opt('out');
if (voice && !/^[a-z]$/.test(voice)) { console.error('build: --voice takes one letter, a voice is never named after its speaker.'); process.exit(1); }
if (target !== 'web' && target !== 'artifact' && target !== 'moved') {
  console.error('build: unknown target "' + target + '". Use --target=web, --target=artifact or --target=moved.');
  process.exit(1);
}

function readEnvFile(path) {
  const out = {};
  if (!existsSync(path)) { return out; }
  for (const raw of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) { continue; }
    const eq = line.indexOf('=');
    if (eq < 1) { continue; }
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) { value = value.slice(1, -1); }
    out[line.slice(0, eq).trim()] = value;
  }
  return out;
}
const fileEnv = readEnvFile(join(root, '.env'));
const setting = key => String(process.env[key] || fileEnv[key] || '').trim();

const off = target !== 'web';   // the artifact and the moved screen never carry analytics settings
const values = {
  POSTHOG_PROJECT_TOKEN: off ? '' : setting('POSTHOG_PROJECT_TOKEN'),
  POSTHOG_HOST: off ? '' : setting('POSTHOG_HOST'),
  SMOLO_ANALYTICS: off ? 'off' : 'on'
};
if (!off) {
  for (const key of ['POSTHOG_PROJECT_TOKEN', 'POSTHOG_HOST']) {
    if (!values[key]) {
      console.warn(key + ' variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ' + key + ' is configured');
    }
  }
}

// Values land inside a JavaScript string in the page, so escape them for that.
const escapeForScript = value => JSON.stringify(String(value)).slice(1, -1).replace(/</g, '\\u003c');
let filled = 0;
// The two font families ship inside the page (design rules: fonts fetched from another company's server fail offline and on hosts that block
// outside requests). fonts/ holds them cut down to the characters the app shows; tools/fonts.py makes those files.
const FACES = [['Barlow', 500, 'barlow-500.woff2'], ['Barlow', 700, 'barlow-700.woff2'], ['Big Shoulders Display', 900, 'bigshoulders-900.woff2']];
const fontCss = FACES.map(([family, weight, file]) => '@font-face{font-family:"' + family + '";font-style:normal;font-weight:' + weight + ';font-display:block;src:url(data:font/woff2;base64,' +
  readFileSync(join(root, 'fonts', file)).toString('base64') + ') format("woff2")}').join('\n');
// The old Claude link's screen (0.30.2): one line and one button, Barlow 700 only, nothing else from the app.
if (target === 'moved') {
  const moved = readFileSync(join(root, 'src/moved.html'), 'utf8').replace('%FONTS%', () => fontCss.split('\n').filter(f => /font-weight:700/.test(f) && /Barlow/.test(f)).join('\n'));
  mkdirSync(join(root, 'dist-moved'), {recursive: true});
  writeFileSync(join(root, 'dist-moved', 'index.html'), moved);
  console.log('built dist-moved/index.html  ' + Math.round(moved.length / 1024) + ' KB  usage analytics: none');
  process.exit(0);
}
let fonts = 0;
// The spoken calls (claude/smolo-voice-lines.md): one voice's clips, by line, as base64 AAC. The file name's line number is dropped; the rest is the key.
const LINES = ['three', 'two', 'one', 'go', 'halfway', 'ten-seconds', 'five-seconds', 'last-one', 'switch-legs', 'switch-arms', 'switch-sides', 'all-out',
  'all-you-have', 'rest', 'breathe', 'shake-it-out', 'slow-your-breath', 'last-move', 'same-moves-again', 'last-round', 'now-slow-down', 'done', 'new-best', 'past-smolos-mark'];
let voiceJs = 'null', voiceBytes = 0;
if (voice) {
  const dir = join(root, 'voice', voice);
  if (!existsSync(dir)) { console.error('build: no recordings in voice/' + voice + '/.'); process.exit(1); }
  const clips = {};
  for (const f of readdirSync(dir).filter(f => f.endsWith('.m4a'))) { const k = f.replace(/^\d+b?-/, '').replace(/\.m4a$/, ''); const b = readFileSync(join(dir, f)); voiceBytes += b.length; clips[k] = b.toString('base64'); }
  const missing = LINES.filter(k => !clips[k]), extra = Object.keys(clips).filter(k => LINES.indexOf(k) < 0);
  if (missing.length || extra.length) { console.error('build: voice ' + voice + ' is missing ' + (missing.join(', ') || 'nothing') + '; unknown clips: ' + (extra.join(', ') || 'none') + '.'); process.exit(1); }
  voiceJs = JSON.stringify({ v: voice, clips });
}
let voices = 0;
const html = readFileSync(join(root, 'src/index.html'), 'utf8')
  .replace(/%(POSTHOG_PROJECT_TOKEN|POSTHOG_HOST|SMOLO_ANALYTICS)%/g, (match, key) => { filled++; return escapeForScript(values[key]); })
  .replace('/*%FONTS%*/', () => { fonts++; return fontCss; })
  .replace('/*%VOICE%*/null', () => { voices++; return voiceJs; });
if (voices !== 1) { console.error('build: the voice placeholder is missing from src/index.html.'); process.exit(1); }
if (filled !== 3) { console.warn('build: expected 3 settings placeholders in src/index.html, found ' + filled + '.'); }
if (fonts !== 1) { console.error('build: the fonts placeholder is missing from src/index.html, so the page would have no fonts.'); process.exit(1); }

// The web build is a whole site (0.26.1): the page names its manifest, icon and link preview, and beside it go the manifest, the
// service worker and the icons. The artifact build lives inside Claude, which serves one file, so it gets none of these.
const VERSION = (html.match(/const APP_VERSION='([^']+)'/) || [])[1] || 'dev';
const SITE_URL = 'https://mountteverett.github.io/smolo/';
const siteHead = ['<link rel="manifest" href="manifest.webmanifest">', '<link rel="apple-touch-icon" href="icons/icon-180.png">',
  '<meta property="og:type" content="website">', '<meta property="og:url" content="' + SITE_URL + '">',
  '<meta property="og:title" content="Smolo. Workouts start at 3 minutes.">',
  '<meta property="og:description" content="A workout app for people starting again. Rest days keep your streak, and there’s nothing to download.">',
  '<meta property="og:image" content="' + SITE_URL + 'icons/icon-1024.png">', '<meta name="twitter:card" content="summary">',
  '<meta name="apple-mobile-web-app-title" content="Smolo">'].join('\n');   // the Home Screen keeps the short name; the tab and the preview carry the line
let heads = 0, titles = 0;
const page = html.replace('<!--%SITE_HEAD%-->', () => { heads++; return off ? '' : siteHead; })
  .replace('<title>Smolo</title>', m => { titles++; return off ? m : '<title>Smolo. Workouts start at 3 minutes.</title>'; });
if (heads !== 1 || titles !== 1) { console.error('build: the site head placeholder or the <title> is missing from src/index.html.'); process.exit(1); }
const outDir = outOpt ? resolve(outOpt) : join(root, off ? 'dist-artifact' : 'dist');
mkdirSync(outDir, {recursive: true});
writeFileSync(join(outDir, 'index.html'), page);
if (!off) {
  writeFileSync(join(outDir, 'manifest.webmanifest'), readFileSync(join(root, 'site/manifest.webmanifest')));
  writeFileSync(join(outDir, 'sw.js'), readFileSync(join(root, 'site/sw.js'), 'utf8').replace('%VERSION%', VERSION));
  mkdirSync(join(outDir, 'icons'), {recursive: true});
  for (const f of ['icon-180.png', 'icon-1024.png', 'icon-main.svg']) writeFileSync(join(outDir, 'icons', f), readFileSync(join(root, 'icons', f)));
}
const analytics = off ? 'off (artifact build)' : (values.POSTHOG_PROJECT_TOKEN && values.POSTHOG_HOST ? 'on, sending to ' + values.POSTHOG_HOST : 'off (not configured)');
console.log('built ' + (outOpt ? join(outDir, 'index.html') : join(off ? 'dist-artifact' : 'dist', 'index.html')) + '  ' + Math.round(page.length / 1024) + ' KB  usage analytics: ' + analytics +
  '  voice: ' + (voice ? voice + ' (' + Math.round(voiceBytes / 1024) + ' KB of clips)' : 'none'));
