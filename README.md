# Smolo

A daily workout app that makes the start too small to fail: three minutes, one tap, and a streak that forgives a missed day. One workout drops one pebble, and ten pebbles make a stack.

The whole app is one HTML file. It is published as a Claude artifact: https://claude.ai/artifact/2TSMnewK3V3WRVDY5zxzmq

## Layout

```
app/src/index.html    the app: markup, styles and script in one file
app/build.mjs         puts the fonts inside the page and writes the two builds
app/fonts/            Barlow 500 and 700, Big Shoulders Display 900, cut down to the characters the app shows
app/icons/            the app icon at each size
app/site/             the web build's own files: manifest.webmanifest and sw.js (the offline copy)
app/tools/            cover.py (coverage report), dead.py (names nothing uses), fonts.py (recuts fonts/), pages.sh (publishes to GitHub Pages)
tests/                the suites, one file each, and runall.sh
```

## Build

```
cd app
node build.mjs --target=artifact   # dist-artifact/index.html: the published file, usage analytics off
node build.mjs                     # dist/: the site for Smolo's own address, usage analytics on if .env is set
```

The web build is a whole site: the page names its manifest, Home Screen icon and link preview, and `dist/` also gets the manifest, the service worker (so the site opens with no network after one visit) and the icons. The artifact build lives inside Claude, which serves one file, so it gets none of these.

Build both every time; two suites test the analytics build. The build is repeatable: the same source gives the same bytes.

The analytics build reads `POSTHOG_PROJECT_TOKEN` and `POSTHOG_HOST` from the environment or from `app/.env`, which is never committed (`app/.env.example` shows the shape). The token is the public project token of PostHog project 799566 (`app/posthog.json`); the PostHog connector's `project-get` returns it as `api_token`. Without it, `dist/` builds with analytics off and the two analytics suites fail.

## Test

```
cd tests
npm install --ignore-scripts
./runall.sh               # every suite, two at a time, about 15 minutes; prints one line per suite, then TOTAL, and exits 1 on any failure
./runall.sh v26 paths     # only these
```

The suites drive Chrome at `/usr/bin/google-chrome`. `wk6` and `wk9` drive WebKit: `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers npx playwright-core install webkit`. Each suite's output goes to `tests/out/<name>.txt`. `tests/where.mjs` says where the suites find the app; `SMOLO_URL`, `SMOLO_SRC` and `SMOLO_DIST` point them elsewhere.

Done means the whole suite is green in one run on the exact file to be published. No skipped suite, no known failure.

Two suites hold the standards set in December 2026: `brand.mjs` (the brand system: type tokens, weights, line heights, motion tokens and curves, presses, loops, the pebble drop, Smolo's blink, reduced motion, the streak without a flame) and `promise.mjs` (no workout runs past the length it names by more than 10 seconds, a 3-minute one runs 180 seconds at most, and a first open's first workout is timed on the clock).

## Coverage

```
cd tests && COVER=/tmp/cov ./runall.sh
cd ../app && python3 tools/cover.py /tmp/cov      # functions that never ran, blocks that never ran, style rules that never matched
python3 tools/dead.py                             # names nothing refers to, and test hooks no suite reads
```

`cover.py` only merges coverage recorded on the current source. Everything it lists is either deleted or listed below with the reason it stays.

## What coverage never reaches, and why it stays

The full run on Dec 12 (27 suites, 919 checks) left 15 small functions, 2 blocks and 1 style rule unreached, about 1.4 KB. Each stays for the reason given. None can run in a desktop test browser that works normally.

- **Only on an iPhone**: the haptic tick through a hidden switch (the block that builds the switch, and the timer that taps it), and `.fitrow::-webkit-scrollbar`, a pseudo-element that coverage never counts as matched.
- **Only when the browser or the Claude host says no**: the empty catch handlers on the screen wake lock and on `navigator.storage.persist`; the Claude host refusing the account save's listener (`Remote.dead`) or its database; `pointercancel` ending a pull; and the copy sheet's Done when the clipboard is blocked.
- **Only when something goes wrong in the analytics build**: the PostHog missing-setting message, `reportError`, and `newId`'s fallback for a browser with no `crypto.randomUUID`.
- **Placeholders replaced before use**: `remoteReadyDone`, and the no-op `runFig` returns when there is no figure or nowhere to draw it.
- **Rare input or timing**: Enter in the tester name field (the suite taps Join), a question's sliding copy removed when a second answer lands before the first slide ends, and the window losing focus mid-drag.
- **The Claude host's hot reload** (`hotApi.snapshot`): only when Claude reloads the page in place.

## How long a workout takes

`runSecs(plan, st)` is the workout on the clock: a 3-second count-in before each move, the move at the person's own pace (each figure's rep time), and the rest after it (a round's breather at a checkpoint). It matched the clock within 5 seconds on every workout measured in December 2026. Every plan is held to its length with `fitTo`: the cool-down goes first, then every move a little shorter (a quarter at most), then the last round, then the last move. The program's pick names its minutes rounded up; the time dial's rest notch is the shortest length that holds it. The program's first workout is held to 172 seconds because the promise names three minutes.

The generators that fill a length (`pickRounds`, `mixRounds`, `stretchSteps`) still count a move with `stepSeconds`, a rough 2.6 seconds a rep. So a dial workout never runs long, but an upper-body mix at the lowest intensity can fall up to 15 percent short. Filling on `runSecs` is the next job here.

## The December bridge

Progress from the old app (Rung) loads through December. The first January release deletes all of it:

- `RUNG1` in the backup code pattern in `readBackup`
- `o.rung`, `o.xpByDate` and the `'rung'` color id in `normalize`

## Rules

- Nothing is published until the owner says "Publish" in the Builder chat.
- No dead code: a feature that is gone is deleted, not hidden or commented out. Git is the archive.
- The copy chat decides every word a person sees. New lines wait in the project doc `claude/rung-copy-queue.md`.
- Never commit `.env`, anything that names people outside this project, or keys. App Store signing uses a key the owner puts in the repository's secrets himself.

## Publishing

Smolo's own address: `app/tools/pages.sh` builds the site and force-pushes `app/dist` to the `gh-pages` branch. The repository's Pages setting must serve that branch (Settings, Pages, Deploy from a branch, `gh-pages`, root).

The Claude link: with the artifact tools, publish `app/dist-artifact/index.html` as `index.html` to slug `0bca1ab6-9701-421e-9bff-adc1ac6d2494` (public, title "Smolo"). Read the live version first and pass it as the base version, then compare the live file's sha256 with the local file.

Where decisions live: the claude.ai project "SMOLO", starting with `claude/rung-build-order.md`.
