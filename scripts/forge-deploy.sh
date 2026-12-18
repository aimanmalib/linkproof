#!/usr/bin/env bash
# Deploy the committed HEAD to one Forge environment and move the rollback tags:
#   forge-<env>-sebelum <- the commit that was live (old forge-<env>-semasa),  forge-<env>-semasa <- HEAD.
# Forge credentials must already be in the environment (FORGE_EMAIL + FORGE_API_TOKEN); this script never reads or prints them.
# Usage: scripts/forge-deploy.sh <development|staging|production> [--terima-major]
#   --terima-major  pass `--approve MAJOR_VERSION_RULE` (scope/egress/web trigger changes); installations then need
#                   `forge install --upgrade` (development) or admin acceptance (production). Measured P0 §8.
set -euo pipefail
env="${1:?usage: forge-deploy.sh <env> [--terima-major]}"
approve=()
[ "${2:-}" = "--terima-major" ] && approve=(--approve MAJOR_VERSION_RULE)
cd "$(dirname "$0")/.."
: "${FORGE_API_TOKEN:?Forge credentials are not loaded in this shell}"
[ -z "$(git status --porcelain)" ] || { echo "forge-deploy: working tree is dirty; commit first" >&2; exit 2; }
export FORGE_DISABLE_ANALYTICS=1

npm run --silent bina
node scripts/semak-manifest.mjs
npx forge deploy -e "$env" --non-interactive ${approve[@]+"${approve[@]}"}

head=$(git rev-parse HEAD)
if prev=$(git rev-parse -q --verify "refs/tags/forge-$env-semasa^{commit}") && [ "$prev" != "$head" ]; then
  git tag -f "forge-$env-sebelum" "$prev" >/dev/null
fi
git tag -f "forge-$env-semasa" "$head" >/dev/null
echo "forge-deploy: $env = $(git rev-parse --short HEAD); rollback target = $(git rev-parse -q --short --verify "refs/tags/forge-$env-sebelum^{commit}" || echo none)"
