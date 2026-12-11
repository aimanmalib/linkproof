#!/usr/bin/env bash
# selepas-suis.sh — one-off check after site.publicAt (Tue 22 Dec 04:00 MYT) opens the full site with no redeploy.
# Run once by an autopilot queue job (L2h). Passes = silent; any failure = one notify warn naming what failed.
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
. "$ROOT/deploy/site.env"
SITE=${SITE_URL%/}
NOTIFY_BIN=${NOTIFY_BIN:-$HOME/bin/notify.sh}
fails=()
"$HOME/bin/meta-awam" "$SITE/" || fails+=("meta-awam")
h=$(curl -s -m 20 -D - -o /dev/null "$SITE/")
b=$(curl -s -m 20 "$SITE/")
grep -qi '^x-robots-tag:.*noindex' <<<"$h" && fails+=("/ still sends X-Robots-Tag noindex")
grep -qiE '<meta name="robots" content="[^"]*noindex' <<<"$b" && fails+=("/ still has meta robots noindex (waiting page?)")
bash "$ROOT/deploy/pantau.sh" >/dev/null 2>&1 || fails+=("demo pages (pantau.sh)")
( cd "$HOME/hackathon" && "$HOME/ops/autopilot/bin/ujian-pelayar.sh" python3 -E -m rupa banding linkproof-selepas-suis --url "$SITE/" ) \
  || fails+=("rupa banding")
if [ ${#fails[@]} -gt 0 ]; then
  "$NOTIFY_BIN" "linkproof after launch switch: ${fails[*]}. Site: $SITE" warn
  echo "GAGAL: ${fails[*]}"; exit 1
fi
echo "LULUS $SITE after site.publicAt"
