#!/bin/bash
# Publish the web build to GitHub Pages: app/dist becomes the gh-pages branch, one commit per release. Run only after "Publish".
# The site is https://mountteverett.github.io/smolo/ once the repository's Pages setting serves the gh-pages branch.
set -e
cd "$(dirname "$0")/.."
node build.mjs
V=$(grep -o "APP_VERSION='[^']*'" src/index.html | cut -d"'" -f2)
ORIGIN=$(git remote get-url origin)
TMP=$(mktemp -d)
cp -r dist/. "$TMP/" && touch "$TMP/.nojekyll"
cd "$TMP"
git init -q -b gh-pages && git add -A
git commit -q -m "Smolo $V

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01SPySAPUDcvDvmZBF869dA4"
git push -q -f "$ORIGIN" gh-pages
echo "gh-pages now holds Smolo $V"
