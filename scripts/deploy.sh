#!/usr/bin/env bash
# Build for GitHub Pages and publish to gh-pages, keeping what the web editor saved there (site.json, uploads/, vault.txt).
set -euo pipefail
cd "$(dirname "$0")/.."
REPO=https://github.com/punnasilarty-cyber/Portfolio-v2.git
rm -rf out .next
MSYS_NO_PATHCONV=1 BASE=/Portfolio-v2 npm run build
tmp=$(mktemp -d)
git clone -q --depth 1 -b gh-pages "$REPO" "$tmp/site"
mkdir "$tmp/keep"
for k in site.json uploads vault.txt; do [ -e "$tmp/site/$k" ] && mv "$tmp/site/$k" "$tmp/keep/"; done
find "$tmp/site" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r out/. "$tmp/keep/." "$tmp/site/"
touch "$tmp/site/.nojekyll"
cd "$tmp/site"
git config user.name punnasilarty-cyber
git config user.email 356074325+punnasilarty-cyber@users.noreply.github.com
git config core.autocrlf false
git add -A
git commit -q -m "Publish site" -m "Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>" || { echo "nothing changed"; exit 0; }
git push -q origin gh-pages
echo published
