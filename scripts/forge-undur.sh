#!/usr/bin/env bash
# Roll one Forge environment back to tag forge-<env>-sebelum, built in a temporary git worktree (the working folder is
# untouched). Afterwards forge-<env>-semasa points at the rolled-back commit, so a second run does not bounce forward.
# Forge credentials must already be in the environment. Usage: scripts/forge-undur.sh <env> [--kering | --terima-major]
#   --kering        build + check the rollback commit but do not deploy (dry run).
#   --terima-major  pass `--approve MAJOR_VERSION_RULE`. Needed when the rollback changes scopes, egress or web triggers
#                   (measured P0 §8). In production a major version is NOT applied to existing installations until each
#                   site admin accepts it, so prefer a forward fix there.
set -euo pipefail
env="${1:?usage: forge-undur.sh <env> [--kering]}"
dry="${2:-}"
approve=()
[ "$dry" = "--terima-major" ] && { approve=(--approve MAJOR_VERSION_RULE); dry=""; }
cd "$(dirname "$0")/.."
repo=$(pwd)
target=$(git rev-parse -q --verify "refs/tags/forge-$env-sebelum^{commit}") || { echo "forge-undur: no tag forge-$env-sebelum" >&2; exit 2; }
[ "$dry" = "--kering" ] || : "${FORGE_API_TOKEN:?Forge credentials are not loaded in this shell}"
export FORGE_DISABLE_ANALYTICS=1

wt=$(mktemp -d "${TMPDIR:-/tmp}/linkproof-undur.XXXXXX")
cleanup() { git -C "$repo" worktree remove --force "$wt" >/dev/null 2>&1 || rm -rf "$wt"; }
trap cleanup EXIT
git worktree add --detach "$wt" "$target" >/dev/null
cd "$wt"
npm ci --no-audit --no-fund --silent
npm run --silent bina
node scripts/semak-manifest.mjs
if [ "$dry" = "--kering" ]; then
  echo "forge-undur: dry run ok; would deploy $(git rev-parse --short HEAD) to $env"
  exit 0
fi
npx forge deploy -e "$env" --non-interactive ${approve[@]+"${approve[@]}"}
git -C "$repo" tag -f "forge-$env-semasa" "$target" >/dev/null
echo "forge-undur: $env rolled back to $(git rev-parse --short HEAD)"
if [ ${#approve[@]} -gt 0 ]; then
  echo "forge-undur: major version: installations stay on the old version until upgraded" >&2
  echo "  (development: npx forge install --upgrade -e $env -s <site> -p Jira; production: each site admin accepts the update)" >&2
fi
