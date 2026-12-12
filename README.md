# Smolo

A daily workout app in one self-contained web page. Three minutes is the whole workout; each one drops a pebble on your pile.

This repository is the Builder's workspace, saved as it stood on 2026-12-11 before "the clean cut" (build order 1, version 4). It still holds old code, backups and patch scripts; later commits delete them. History is the archive.

- `rung-web/` the app: `src/index.html` is the source, `node build.mjs` writes `dist/index.html` (with usage analytics, if a `.env` gives a PostHog project token) and `node build.mjs --target=artifact` writes `dist-artifact/index.html` (without). `icons/` holds the icon files cut from the locked mark.
- `rungtest/` the test suites (Playwright with Chrome). `npm install` there first. Paths inside the scripts still point at `/home/claude/...`.
- `sheet67/`, `shelf68/` the brand sheet and shelf test generators (the App Store screenshots they read are not in the repository).

The old names (Rung, rung-web, rungtest) are renamed in a later step. Nothing here is published as a site yet.
