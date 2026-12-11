#!/usr/bin/env bash
# Full test gate (Depot CI runs this; on the shared host run single tests instead).
#   root:  npm ci · tsc --noEmit · vitest · i18n · bina + semak-manifest (offline) · forge lint (only with Forge credentials, D10)
#   site/: npm ci · npm test · npm run build · Playwright WebKit + Chromium e2e
#   root:  panel e2e on the local preview (Playwright WebKit iPhone 13 + Chromium; same Playwright version as site/)
set -euo pipefail
cd "$(dirname "$0")/.."

step() { printf '\n== %s\n' "$*"; }

step "root: npm ci";       npm ci --no-audit --no-fund
step "root: typecheck";    npx tsc --noEmit
step "root: vitest";       npx vitest run
step "root: i18n";         node scripts/semak-i18n.mjs locales
step "root: bina";         npm run --silent bina
step "root: manifest";     node scripts/semak-manifest.mjs
if [ -n "${FORGE_API_TOKEN:-}" ]; then
  step "root: forge lint"; npx forge lint
else
  step "root: forge lint skipped (no Forge credentials in this shell; offline manifest check ran above)"
fi

cd site
step "site: npm ci";       npm ci --no-audit --no-fund
step "site: unit";         npm test
step "site: build";        npm run build
step "site: browsers";     npx playwright install --with-deps webkit chromium
step "site: e2e";          npm run e2e
cd ..
step "root: panel e2e";    npm run --silent e2e:panel   # local preview (scripts/pratonton), browsers from the site step
echo; echo "gerbang-ujian: OK"
