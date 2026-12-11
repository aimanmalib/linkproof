#!/usr/bin/env bash
# Full test gate (Depot CI runs this; on the shared host run single tests instead).
#   root:  npm ci · tsc --noEmit · vitest · i18n · forge lint (when manifest.yml exists)
#   site/: npm ci · npm test · npm run build · Playwright WebKit + Chromium e2e
set -euo pipefail
cd "$(dirname "$0")/.."

step() { printf '\n== %s\n' "$*"; }

step "root: npm ci";       npm ci --no-audit --no-fund
step "root: typecheck";    npx tsc --noEmit
step "root: vitest";       npx vitest run
step "root: i18n";         node scripts/semak-i18n.mjs locales
if [ -f manifest.yml ]; then
  step "root: forge lint"; npx forge lint
fi

cd site
step "site: npm ci";       npm ci --no-audit --no-fund
step "site: unit";         npm test
step "site: build";        npm run build
step "site: browsers";     npx playwright install --with-deps webkit chromium
step "site: e2e";          npm run e2e
echo; echo "gerbang-ujian: OK"
