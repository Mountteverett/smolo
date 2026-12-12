// Builds the single-file app into dist/.
// Settings come from the environment, then from .env (the environment wins). Nothing here is required:
// with no PostHog settings the build still succeeds and the app runs with usage analytics off.
//
//   node build.mjs                    the web build, with usage analytics if POSTHOG_* are set   -> dist/index.html
//   node build.mjs --target=artifact  the Claude artifact build, usage analytics always off      -> dist-artifact/index.html
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const arg = process.argv.slice(2).find(a => a.startsWith('--target='));
const target = arg ? arg.split('=')[1] : 'web';
if (target !== 'web' && target !== 'artifact') {
  console.error('build: unknown target "' + target + '". Use --target=web or --target=artifact.');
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

const off = target === 'artifact';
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
// outside requests). fonts/ holds them cut down to the characters the app shows; tools/fonts56.py makes those files.
const FACES = [['Barlow', 500, 'barlow-500.woff2'], ['Barlow', 600, 'barlow-600.woff2'], ['Barlow', 700, 'barlow-700.woff2'],
  ['Big Shoulders Display', 700, 'bigshoulders-700.woff2'], ['Big Shoulders Display', 900, 'bigshoulders-900.woff2']];
const fontCss = FACES.map(([family, weight, file]) => '@font-face{font-family:"' + family + '";font-style:normal;font-weight:' + weight + ';font-display:block;src:url(data:font/woff2;base64,' +
  readFileSync(join(root, 'fonts', file)).toString('base64') + ') format("woff2")}').join('\n');
let fonts = 0;
const html = readFileSync(join(root, 'src/index.html'), 'utf8')
  .replace(/%(POSTHOG_PROJECT_TOKEN|POSTHOG_HOST|SMOLO_ANALYTICS)%/g, (match, key) => { filled++; return escapeForScript(values[key]); })
  .replace('/*%FONTS%*/', () => { fonts++; return fontCss; });
if (filled !== 3) { console.warn('build: expected 3 settings placeholders in src/index.html, found ' + filled + '.'); }
if (fonts !== 1) { console.error('build: the fonts placeholder is missing from src/index.html, so the page would have no fonts.'); process.exit(1); }

const outDir = join(root, off ? 'dist-artifact' : 'dist');
mkdirSync(outDir, {recursive: true});
writeFileSync(join(outDir, 'index.html'), html);
const analytics = off ? 'off (artifact build)' : (values.POSTHOG_PROJECT_TOKEN && values.POSTHOG_HOST ? 'on, sending to ' + values.POSTHOG_HOST : 'off (not configured)');
console.log('built ' + join(off ? 'dist-artifact' : 'dist', 'index.html') + '  ' + Math.round(html.length / 1024) + ' KB  usage analytics: ' + analytics);
