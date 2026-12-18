#!/usr/bin/env bash
# Full production build: bundle, prerender every page, 404 fallback, sitemap.
set -euo pipefail
cd "$(dirname "$0")/.."
npx vite build
cp dist/index.html dist/404.html
npx vite preview --port 4173 --strictPort > /tmp/preview.log 2>&1 &
PREVIEW=$!
sleep 3
node tools/prerender.mjs http://localhost:4173/mawsim-coffee dist
kill $PREVIEW 2>/dev/null || true
touch dist/.nojekyll
rm -rf dist/tools
