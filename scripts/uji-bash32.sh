#!/usr/bin/env bash
# Run the repo's shell scripts under bash 3.2 (the bash macOS ships), so `set -u` + an empty array, `declare -A`, `${x,,}` and
# other bash 4+ features fail here instead of on a laptop. N9 (4), lesson PL-59.
#   In CI:   docker run --rm -v "$PWD:/w" -w /w bash:3.2 bash scripts/uji-bash32.sh   (.github/workflows/bash32.yml,
#            and scripts/gerbang-ujian.sh when docker is available)
#   Anywhere else it refuses to run unless the shell is bash 3.x (LP_BASH32_ANY=1 overrides, for debugging only).
# Three layers, every tracked *.sh:
#   1. `bash -n` under this bash;
#   2. a scan for bash 4+ syntax (bash 3.2 parses some of it and only fails when the line runs);
#   3. the Forge scripts run end to end with stub git/npm/npx/node/tar on PATH; the stub log must show the exact
#      `forge deploy` call, with and without --terima-major. No network, no credentials (a dummy token is exported).
set -euo pipefail
cd "$(dirname "$0")/.."
akar=$(pwd)

if [ "${BASH_VERSINFO[0]}" != 3 ] && [ "${LP_BASH32_ANY:-}" != 1 ]; then
  echo "uji-bash32: this is bash $BASH_VERSION; run it under bash 3.2 (see the header)" >&2
  exit 2
fi
echo "uji-bash32: bash $BASH_VERSION"

gagal=0
salah() { echo "  FAIL: $*" >&2; gagal=$((gagal + 1)); }

skrip=$(find scripts site/deploy video -name '*.sh' -not -path '*/node_modules/*' | sort)

echo "== 1. syntax (bash -n)"
for f in $skrip; do
  "$BASH" -n "$f" || salah "$f does not parse under bash $BASH_VERSION"
done

echo "== 2. bash 4+ features"
# declare/local/typeset -A, case modification ${x,,} ${x^^} ${x,} ${x^}, ${x@Q}, mapfile/readarray, coproc, |&, &>>,
# ${arr[-1]}, ${x: -n} is fine (3.2 has it). This file is skipped: the patterns live in it.
corak='(declare|local|typeset)[[:space:]]+-[a-zA-Z]*A|\$\{[A-Za-z_][A-Za-z0-9_]*(\[[^]]*\])?(,,|\^\^|,|\^|@[QEPAaKk])\}|(^|[;&|[:space:]])(mapfile|readarray|coproc)[[:space:]]|\|&|&>>|\[-[0-9]+\]\}'
for f in $skrip; do
  [ "$f" = scripts/uji-bash32.sh ] && continue
  if grep -nE "$corak" "$f" | grep -vE '^[0-9]+:[[:space:]]*#' >/tmp/uji-bash32.$$ 2>/dev/null; then
    salah "$f uses bash 4+ syntax:"; sed 's/^/        /' /tmp/uji-bash32.$$ >&2
  fi
done
rm -f /tmp/uji-bash32.$$

echo "== 3. Forge scripts end to end with stubs"
kerja=$(mktemp -d "${TMPDIR:-/tmp}/uji-bash32.XXXXXX")
trap 'rm -rf "$kerja"' EXIT
stub="$kerja/bin"; mkdir -p "$stub"
log="$kerja/log"
judges=$(sed -n 's/.*"judges"[^}]*"id": *"\([^"]*\)".*/\1/p' config/forge-apps.json)
listing=$(sed -n 's/.*"listing"[^}]*"id": *"\([^"]*\)".*/\1/p' config/forge-apps.json)
[ -n "$judges" ] && [ -n "$listing" ] || { echo "uji-bash32: cannot read app ids from config/forge-apps.json" >&2; exit 1; }

# Each stub appends "<tool> <args>" to the log. git answers just enough for the scripts' happy path.
for t in npm npx; do
  printf '#!/bin/sh\necho "%s $*" >> "%s"\n' "$t" "$log" > "$stub/$t"
done
cat > "$stub/node" <<EOF
#!/bin/sh
echo "node \$*" >> "$log"
case "\$*" in
  *judges.id*) echo "$judges" ;;
  *listing.id*) echo "$listing" ;;
esac
EOF
cat > "$stub/tar" <<EOF
#!/bin/sh
echo "tar \$*" >> "$log"
cat > /dev/null
while [ \$# -gt 0 ]; do [ "\$1" = -C ] && { cp "$akar/manifest.yml" "\$2/manifest.yml"; exit 0; }; shift; done
EOF
cat > "$stub/git" <<EOF
#!/bin/sh
echo "git \$*" >> "$log"
[ "\$1" = -C ] && shift 2
case "\$1" in
  status) ;;
  rev-parse) echo 0123456789abcdef0123456789abcdef01234567 ;;
  *) ;;
esac
EOF
chmod +x "$stub"/*

jalan() { # <expected forge deploy args> <script> <args...>
  local mahu="$1"; shift
  : > "$log"
  if ! (PATH="$stub:$PATH" FORGE_API_TOKEN=dummy "$BASH" "$@") > "$kerja/out" 2>&1; then
    salah "$* exited non-zero under bash $BASH_VERSION:"; sed 's/^/        /' "$kerja/out" >&2; return 0
  fi
  if [ "$mahu" = "-" ]; then
    if grep -q '^npx forge deploy' "$log"; then salah "$* deployed during a dry run"; return 0; fi
  else
    grep -qx "npx forge deploy $mahu" "$log" || { salah "$* did not run 'npx forge deploy $mahu'; stub log:"; sed 's/^/        /' "$log" >&2; return 0; }
  fi
  echo "  ok: $*"
}

major="--approve MAJOR_VERSION_RULE"
jalan "-e development --non-interactive"          scripts/forge-deploy.sh development
jalan "-e development --non-interactive $major"   scripts/forge-deploy.sh development --terima-major
jalan "-e development --non-interactive"          scripts/forge-undur.sh development
jalan "-e development --non-interactive $major"   scripts/forge-undur.sh development --terima-major
jalan "-"                                         scripts/forge-undur.sh development --kering
jalan "-e development --non-interactive"          scripts/forge-salinan.sh development
jalan "-e development --non-interactive $major"   scripts/forge-salinan.sh development --terima-major
jalan "-"                                         scripts/forge-salinan.sh development --kering

if [ "$gagal" -gt 0 ]; then
  echo "uji-bash32: $gagal failure(s)" >&2
  exit 1
fi
echo "uji-bash32: OK"
