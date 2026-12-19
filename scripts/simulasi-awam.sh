#!/usr/bin/env bash
# JG13 (a): simulate the house public-repo gate on a COPY of this repo + a COPY of the entry folder (read-only for the real ones).
#   bash scripts/simulasi-awam.sh [output-file]      (default docs/bukti/jg13/simulasi.txt)
# Clone -> origin set to the GitHub remote -> internal notes untracked in the clone -> entry copy (HACKATHON_ENTRI) points
# repo_lain at the clone with repo_awam_perlu=true -> the gate's named checks `hantar.awam_semak.semak_repo` (read-only; never edits visibility).
# Expected: every named check passes; the only open item is visibility PRIVATE (opening = house gate, not this script).
set -euo pipefail
akar="$(cd "$(dirname "$0")/.." && pwd)"
keluar="${1:-$akar/docs/bukti/jg13/simulasi.txt}"
slug="2026-codegeist-2026"
hack="${HACKATHON:-$HOME/hackathon}"
entri_asal="$hack/entri/$slug"
for v in $(env | grep -o '^GIT_[A-Z_]*' || true); do unset "$v"; done
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

git clone -q "$akar" "$tmp/linkproof"
asal="$(git -C "$akar" remote get-url origin)"
git -C "$tmp/linkproof" remote set-url origin "$asal"
for f in CLAUDE.md NEXT.md; do
  if [ -n "$(git -C "$tmp/linkproof" ls-files -- "$f")" ]; then git -C "$tmp/linkproof" rm -q --cached -- "$f"; fi
done
if ! git -C "$tmp/linkproof" diff --cached --quiet; then
  git -C "$tmp/linkproof" -c user.name=sim -c user.email=sim@example.invalid commit -qm "sim: internal notes untracked"
fi

mkdir -p "$tmp/entri"
cp -a "$entri_asal" "$tmp/entri/$slug"
python3 - "$tmp/entri/$slug" "$akar" "$tmp/linkproof" <<'PY'
import json, os, sys
d, asal, klon = sys.argv[1:4]
def tukar(p, fn):
    with open(p, encoding="utf-8") as f:
        x = json.load(f)
    fn(x)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(x, f, ensure_ascii=False, indent=1)
kanon = os.path.realpath(asal)
tukar(os.path.join(d, "entri.json"),
      lambda e: e.__setitem__("repo_lain", [klon] + [r for r in e.get("repo_lain") or []
                                                     if os.path.realpath(os.path.expanduser(r)) != kanon]))
tukar(os.path.join(d, "hantar.json"), lambda h: h.__setitem__("repo_awam_perlu", True))
PY

json="$tmp/semak.json"
# legasi maps a folder to its registered work by PATH; the clone path is unregistered, so the id is read from the real repo
# (same command, read-only) and passed explicitly for the clone.
ciptaan="$("$HOME/legasi/bin/legasi" semak --repo-awam "$akar" 2>&1 | sed -n 's/.*dikenal pasti dari laluan = //p' | head -1)"
[ -n "$ciptaan" ] || { echo "legasi: no registered work for $akar" >&2; exit 1; }
# --cuba only reports «tunggu» outside the opening window, so the named checks (hantar.awam_semak.semak_repo) run directly.
(cd "$hack" && LP_CIPTAAN="$ciptaan" HACKATHON_ENTRI="$tmp/entri" timeout 900 python3 -I -c '
import json, os, sys
sys.path.insert(0, os.getcwd())
from hantar import awam, awam_semak
def jalan(argv, had_s, cwd=None):
    if "--repo-awam" in argv:
        argv = argv + ["--ciptaan", os.environ["LP_CIPTAAN"]]
    return awam_semak.jalan_lalai(argv, had_s, cwd)
d = os.path.join(os.environ["HACKATHON_ENTRI"], sys.argv[1])
hantar = json.load(open(os.path.join(d, "hantar.json")))
print(json.dumps(awam_semak.semak_repo(sys.argv[2], awam.muat_config(), jalan, hantar=hantar)))
' "$slug" "$tmp/linkproof") > "$json"
mkdir -p "$(dirname "$keluar")"
LP_CIPTAAN="$ciptaan" python3 - "$json" "$asal" "$tmp" > "$keluar" <<'PY'
import json, sys
items, asal, tmp = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
print("JG13 public-gate simulation (hantar.awam_semak.semak_repo on a clone + entry copy; read-only)")
print("origin:", asal)
print("legasi work id (from the real repo path):", __import__("os").environ.get("LP_CIPTAAN", "?"))
gagal = []
for s in items:
    tanda = "PASS" if s["lulus"] else "FAIL"
    lain = " [%s]" % s["nilai"] if s.get("nilai") else ""
    print("%-5s %-14s%s %s" % (tanda, s["nama"], lain, (s.get("ringkas") or "").replace(tmp, "<tmp>").replace(chr(10), " ")[:160]))
    if not s["lulus"]:
        gagal.append(s["nama"])
print("failed:", ", ".join(gagal) or "none")
print("expected open item: visibility PRIVATE (opened by the house gate in its window, not by this script)")
PY
cat "$keluar"
