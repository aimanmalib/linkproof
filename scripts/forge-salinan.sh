#!/usr/bin/env bash
# Deploy the committed HEAD as the Marketplace LISTING app (D48): same code, other app.id. The judges' app stays in
# manifest.yml; the listing id lives in config/forge-apps.json `listing.id`. Built in a temporary `git archive HEAD` copy
# (node_modules linked from the repo), so the working folder and manifest.yml are never touched.
# Rollback tags in this repo: forge-salinan-<env>-sebelum / -semasa (same scheme as scripts/forge-deploy.sh).
# Forge credentials must already be in the environment; this script never reads or prints them.
# Usage: scripts/forge-salinan.sh <development|staging|production> [--kering | --terima-major]
#   --kering        build + check the copy and print its app id, do not deploy (dry run; no credentials needed).
#   --terima-major  pass `--approve MAJOR_VERSION_RULE`.
set -euo pipefail
env="${1:?usage: forge-salinan.sh <env> [--kering | --terima-major]}"
mode="${2:-}"
approve=()
[ "$mode" = "--terima-major" ] && approve=(--approve MAJOR_VERSION_RULE)
cd "$(dirname "$0")/.."
repo=$(pwd)
[ "$mode" = "--kering" ] || : "${FORGE_API_TOKEN:?Forge credentials are not loaded in this shell}"
[ "$mode" = "--kering" ] || [ -z "$(git status --porcelain)" ] || { echo "forge-salinan: working tree is dirty; commit first" >&2; exit 2; }
export FORGE_DISABLE_ANALYTICS=1

judges=$(node -e 'console.log(require("./config/forge-apps.json").judges.id)')
listing=$(node -e 'console.log(require("./config/forge-apps.json").listing.id)')
grep -qF "  id: $judges" manifest.yml || { echo "forge-salinan: manifest.yml app.id is not judges.id in config/forge-apps.json" >&2; exit 2; }
[ "$listing" != "$judges" ] || { echo "forge-salinan: listing.id equals judges.id" >&2; exit 2; }

tmp=$(mktemp -d "${TMPDIR:-/tmp}/linkproof-salinan.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
git archive HEAD | tar -x -C "$tmp"
ln -s "$repo/node_modules" "$tmp/node_modules"
cd "$tmp"
sed "s|^  id: ${judges}\$|  id: ${listing}|" manifest.yml > manifest.yml.baru && mv manifest.yml.baru manifest.yml  # no sed -i: BSD sed differs
[ "$(grep -c "^  id: ${listing}\$" manifest.yml)" = 1 ] || { echo "forge-salinan: app.id swap failed" >&2; exit 1; }
npm run --silent bina
node scripts/semak-manifest.mjs
if [ "$mode" = "--kering" ]; then
  echo "forge-salinan: dry run ok; would deploy $(git -C "$repo" rev-parse --short HEAD) as ${listing} to $env"
  exit 0
fi
npx forge deploy -e "$env" --non-interactive ${approve[@]+"${approve[@]}"}

head=$(git -C "$repo" rev-parse HEAD)
if prev=$(git -C "$repo" rev-parse -q --verify "refs/tags/forge-salinan-$env-semasa^{commit}") && [ "$prev" != "$head" ]; then
  git -C "$repo" tag -f "forge-salinan-$env-sebelum" "$prev" >/dev/null
fi
git -C "$repo" tag -f "forge-salinan-$env-semasa" "$head" >/dev/null
echo "forge-salinan: $env = $(git -C "$repo" rev-parse --short HEAD) as ${listing}"
