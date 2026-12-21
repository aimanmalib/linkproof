"""R4 pra-pintu: README dirender penyalur GFM GitHub (`gh api markdown`), ditangkap Chromium desktop + WebKit iPhone 13.
Repo masih PRIVATE, jadi halaman repo sebenar ditangkap selepas pintu awam; ini membuktikan markdown yang sama dirender
tanpa limpahan mendatar dan imej relatif wujud. Guna: python3 scripts/tangkap-readme.py <folder-keluar> [README.md ...]"""
import json, subprocess, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

AKAR = Path(__file__).resolve().parent.parent
REPO = "aimanmalib/linkproof"
# Bekas mengikut susun atur artikel README GitHub: lebar maks, jadual/kod menatal di dalam kotaknya sendiri.
CSS = """body{margin:0;font:16px/1.5 -apple-system,system-ui,sans-serif}
.markdown-body{box-sizing:border-box;max-width:1012px;margin:0 auto;padding:32px}
@media (max-width:767px){.markdown-body{padding:16px}}
img{max-width:100%;box-sizing:content-box}
table{display:block;width:max-content;max-width:100%;overflow:auto;border-collapse:collapse}
td,th{border:1px solid #d1d9e0;padding:6px 13px}
pre{overflow:auto;padding:16px;background:#f6f8fa}
code{white-space:break-spaces}pre code{white-space:pre}
@media (prefers-color-scheme:dark){body{background:#0d1117;color:#f0f6fc}pre{background:#151b23}td,th{border-color:#3d444d}a{color:#4493f8}}"""

keluar, *fail = sys.argv[1:]
fail = fail or ["README.md", "README.ms.md"]
out = Path(keluar); out.mkdir(parents=True, exist_ok=True)
hasil = []
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    halaman = {}
    for f in fail:
        html = subprocess.run(["gh", "api", "markdown", "-f", "mode=gfm", "-f", f"context={REPO}", "-F", f"text=@{AKAR / f}"],
                              capture_output=True, text=True, check=True).stdout
        h = Path(tmp) / (f + ".html")
        h.write_text(f'<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">'
                     f'<base href="{AKAR.as_uri()}/"><style>{CSS}</style><article class=markdown-body>{html}</article>')
        halaman[f] = h.as_uri()
    pelayar = {"chromium-desktop": (p.chromium, {"viewport": {"width": 1440, "height": 900}}),
               "webkit-iphone13": (p.webkit, p.devices["iPhone 13"])}
    for nama, (jenis, opt) in pelayar.items():
        b = jenis.launch()
        for skema in ("light", "dark"):
            ctx = b.new_context(**opt, color_scheme=skema)
            pg = ctx.new_page()
            for f, url in halaman.items():
                pg.goto(url, wait_until="load")
                sw, cw = pg.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
                rosak = pg.evaluate("[...document.images].filter(i => !i.src.startsWith('http') && !i.naturalWidth).map(i => i.getAttribute('src'))")
                png = f"{f.replace('.', '-')}-{nama}-{skema}.png"
                pg.screenshot(path=str(out / png), full_page=False)
                hasil.append({"fail": f, "pelayar": nama, "skema": skema, "sw": sw, "cw": cw, "imej_rosak": rosak,
                              "ok": sw <= cw and not rosak, "png": png})
            ctx.close()
        b.close()
(out / "ukuran.json").write_text(json.dumps(hasil, indent=1))
gagal = [h for h in hasil if not h["ok"]]
print(f"{len(hasil)} tangkapan, gagal: {len(gagal)}")
for h in gagal: print("GAGAL", h)
sys.exit(1 if gagal else 0)
