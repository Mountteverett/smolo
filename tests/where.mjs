// Where the suites find the app and their own files. Everything is relative to this folder, so the repository can live anywhere.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
export const TESTS = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(TESTS, '../app');
export const SRC_FILE = process.env.SMOLO_SRC || path.join(APP, 'src/index.html');
export const APP_FILE = process.env.SMOLO_DIST || path.join(APP, 'dist-artifact/index.html');   // the published build
export const WEB_FILE = path.join(APP, 'dist/index.html');                                     // the build with usage analytics
export const APP_URL = process.env.SMOLO_URL || pathToFileURL(APP_FILE).href;
export const OUT_DIR = path.join(TESTS, 'out');
export const FONTSOURCE = path.join(TESTS, 'node_modules/@fontsource');
