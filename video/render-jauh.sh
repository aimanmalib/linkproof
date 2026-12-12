#!/usr/bin/env bash
# Render video/index.html off the host (house rule: render/ffmpeg via `berat`), then loudnorm + video/JANA.json with the
# judge-package engine under a memory-capped host scope.
#   Before: python3 -P -E ~/hackathon/pakej video suara ~/linkproof && python3 -P -E ~/hackathon/pakej video bina ~/linkproof --semak-sahaja
#   Run:    bash video/render-jauh.sh
set -eu
V="$(cd "$(dirname "$0")" && pwd)"
REPO="$(dirname "$V")"
HF_VERSI="${HF_VERSI:-0.9.52}"
ST="$(mktemp -d)"
trap 'rm -rf "$ST"' EXIT
mkdir -p "$ST/work/suara"
cp "$V/index.html" "$V/hyperframes.json" "$ST/"
cp -r "$V/assets" "$ST/"
cp "$V"/work/suara/*.mp3 "$ST/work/suara/"
cat > "$ST/render.sh" <<IN
# no root on the pool machine: static ffmpeg + ffprobe into PATH
# (the image has no xz: python's lzma unpacks the tarball)
mkdir -p ff && curl -fsSL -o ff.tar.xz https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz
python3 -c "import tarfile;t=tarfile.open('ff.tar.xz');[(setattr(m,'name',m.name.split('/')[-1]),t.extract(m,'ff')) for m in t.getmembers() if m.name.split('/')[-1] in ('ffmpeg','ffprobe')]"
chmod +x ff/ffmpeg ff/ffprobe
export PATH="\$PWD/ff:\$PATH" HYPERFRAMES_FFMPEG_PATH="\$PWD/ff/ffmpeg" HYPERFRAMES_FFPROBE_PATH="\$PWD/ff/ffprobe"
ffmpeg -version | head -1
export HYPERFRAMES_NO_TELEMETRY=1
npx --yes hyperframes@$HF_VERSI render --output \$KELUAR/mentah.mp4 --crf 18 > \$KELUAR/render.log 2>&1
tail -5 \$KELUAR/render.log
IN
OUT="$HOME/kolam-hasil/linkproof-render-$(date +%Y%m%d-%H%M%S)"
berat --resepi playwright --rangkaian --jam 1 --dari "$ST" --ke "$OUT" -- 'bash render.sh'
test -s "$OUT/mentah.mp4"
berat --hanya hos --mem-gb 3 --cpu 2 -- "python3 -P -E $HOME/hackathon/pakej video akhir $REPO --masuk $OUT/mentah.mp4 && python3 -P -E $HOME/hackathon/pakej video ukur $REPO"
echo "mentah: $OUT/mentah.mp4"
