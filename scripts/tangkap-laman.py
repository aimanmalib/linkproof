"""Tangkapan bukti laman hidup: WebKit iPhone 13 + 320 px + desktop; mengukur limpahan mendatar.
Guna: python3 scripts/tangkap-laman.py <url-asas> <folder-keluar> [laluan ...]"""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

asas, keluar, *laluan = sys.argv[1:]
laluan = laluan or ["/"]
out = Path(keluar); out.mkdir(parents=True, exist_ok=True)
hasil = []
with sync_playwright() as p:
    wk = p.webkit.launch()
    muka = {
        "iphone13": p.devices["iPhone 13"],
        "w320": {**p.devices["iPhone SE"], "viewport": {"width": 320, "height": 640}},
        "desktop": {"viewport": {"width": 1440, "height": 900}},
    }
    for nama, opt in muka.items():
        for skema in ("light", "dark"):
            ctx = wk.new_context(**opt, color_scheme=skema)
            pg = ctx.new_page()
            for l in laluan:
                pg.goto(asas.rstrip("/") + l, wait_until="networkidle")
                pg.wait_for_timeout(600)
                sw, cw = pg.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
                f = f"{(l.strip('/') or 'root').replace('/', '-')}-{nama}-{skema}.png"
                pg.screenshot(path=str(out / f))
                hasil.append({"laluan": l, "muka": nama, "skema": skema, "sw": sw, "cw": cw, "ok": sw <= cw, "fail": f})
            ctx.close()
    wk.close()
(out / "ukuran.json").write_text(json.dumps(hasil, indent=1))
gagal = [h for h in hasil if not h["ok"]]
print(f"{len(hasil)} tangkapan, limpahan: {len(gagal)}")
for h in gagal: print("LIMPAH", h)
sys.exit(1 if gagal else 0)
