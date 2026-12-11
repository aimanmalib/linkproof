#!/usr/bin/env bash
# pantau.sh — hourly check that the public demo pages still prove what they claim (PRD §8, PL-148).
# Cron line tagged LINKPROOF-PANTAU (installed with ~/bin/cron-tambah-baris). Silent when healthy; one warn on the
# first failure, one info on recovery (state file outside the repo). Values come from deploy/site.env.
#   bash deploy/pantau.sh            check now
#   PANTAU_KERING=1 bash deploy/pantau.sh   print the result, never notify
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
. "$ROOT/deploy/site.env"
SITE=${PANTAU_SITE:-${SITE_URL%/}}   # PANTAU_SITE: test override (tests/pantau.test.mjs)
NOTIFY_BIN=${NOTIFY_BIN:-$HOME/bin/notify.sh}
STATE=${PANTAU_STATE:-$HOME/.local/state/linkproof-pantau.gagal}
TRIES=${PANTAU_TRIES:-3} WAIT=${PANTAU_WAIT:-10}
UA='Mozilla/5.0 (linkproof-pantau)'

# One fetch with retries; prints status code, saves headers + body.
get() {
  local i c
  for i in $(seq 1 "$TRIES"); do
    c=$(curl -s -m 20 -A "$UA" -D "$TMP/h" -o "$TMP/b" -w '%{http_code}' "$SITE$1" || true)
    [ "$c" = 200 ] && { echo 200; return; }
    [ "$i" -lt "$TRIES" ] && sleep "$WAIT"
  done
  echo "${c:-000}"
}

TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
fails=()
for p in / /robots.txt ${ALIVE_PATHS:-}; do
  c=$(get "$p")
  if [ "$c" != 200 ]; then fails+=("$p=$c"); continue; fi
  # The planted defects are the product demo: a 200 page that lost its defect (or its card) is also a failure.
  case "$p" in
    /demo/noindex) grep -qi '^x-robots-tag:.*noindex' "$TMP/h" || fails+=("$p lost X-Robots-Tag") ;;
    /demo/good) grep -q 'property="og:image"' "$TMP/b" || fails+=("$p lost og:image") ;;
    /robots.txt) grep -qi '^disallow: */demo/robots-blocked' "$TMP/b" || fails+=("$p lost the robots-blocked rule") ;;
  esac
done

if [ -n "${PANTAU_KERING:-}" ]; then
  [ ${#fails[@]} -eq 0 ] && echo "LULUS $SITE" || echo "GAGAL $SITE: ${fails[*]}"
  [ ${#fails[@]} -eq 0 ]; exit
fi
if [ ${#fails[@]} -gt 0 ]; then
  if [ ! -f "$STATE" ]; then
    mkdir -p "$(dirname "$STATE")"; date -Is > "$STATE"
    "$NOTIFY_BIN" "linkproof demo pages failing (judges use them): ${fails[*]}. Check: bash ~/linkproof/site/deploy/deploy.sh --status" warn
  fi
  exit 1
fi
if [ -f "$STATE" ]; then
  rm -f "$STATE"; "$NOTIFY_BIN" "linkproof demo pages answer again: $SITE" info
fi
exit 0
