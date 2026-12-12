# Video shots of the work item panel and project page on the local preview (scripts/pratonton: the real Custom UI with
# a stand-in bridge; seed=checked runs the real engine against the live demo pages). Light Jira tokens, EN, 2x pixels.
# These are skeleton shots: video/SHOTS.md lists the in-Jira captures that replace them.
# Run: npm run bina; PRATONTON_PORT=4318 node scripts/pratonton.mjs &
#      ~/ops/autopilot/bin/ujian-pelayar.sh python3 video/tangkap.py http://127.0.0.1:4318
import pathlib, sys, urllib.request
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip("/")
root = pathlib.Path(__file__).resolve().parent.parent
out = root / "video" / "assets"
out.mkdir(parents=True, exist_ok=True)
image = (root / "site/public/demo/assets/winter-flight.png").read_bytes()


def reset(seed):
    urllib.request.urlopen(urllib.request.Request(f"{base}/__reset?seed={seed}", method="POST")).read()


def panel(p, seed, width=640):
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": width, "height": 900}, device_scale_factor=2).new_page()
    pg.route("https://linkproof.sasateguh.com/demo/assets/**", lambda r: r.fulfill(body=image, content_type="image/png"))
    reset(seed)
    pg.goto(f"{base}/?theme=light&locale=en_US")
    return b, pg


def collapse_all(pg):
    for t in pg.locator('.lp-link__toggle[aria-expanded="true"]').all():
        t.click()


def link(pg, name):
    return pg.locator(".lp-link").filter(has=pg.locator(f'[title*="/demo/{name}?"]'))


shots = []
with sync_playwright() as p:
    b, pg = panel(p, "empty")
    pg.wait_for_timeout(800)
    pg.screenshot(path=str(out / "p-kosong.png"), full_page=True)
    shots.append("p-kosong")
    b.close()

    b, pg = panel(p, "checked")
    pg.wait_for_selector(".lp-link")
    collapse_all(pg)
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(out / "p-senarai.png"), full_page=True)
    shots.append("p-senarai")
    for name, style in (("no-image", None), ("robots-blocked", None), ("bad-utm", None)):
        collapse_all(pg)
        item = link(pg, name)
        item.locator(".lp-link__toggle").click()
        if style:
            item.get_by_role("radio", name=style).click()
        pg.wait_for_timeout(400)
        item.screenshot(path=str(out / f"p-{name}.png"))
        shots.append(f"p-{name}")
    collapse_all(pg)
    pg.locator(".lp-fix .lp-btn").click()
    pg.wait_for_selector(".lp-confirm")
    pg.wait_for_timeout(300)
    pg.locator(".lp-fix").screenshot(path=str(out / "p-fix.png"))
    shots.append("p-fix")
    b.close()

    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 1280, "height": 820}, device_scale_factor=1.5).new_page()
    reset("checked")
    pg.goto(f"{base}/summary/?theme=light&locale=en_US")
    pg.locator(".lp-table").wait_for()
    pg.wait_for_timeout(400)
    pg.screenshot(path=str(out / "ringkasan.png"))
    shots.append("ringkasan")
    b.close()
print(" ".join(shots))
