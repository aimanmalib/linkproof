# Screenshots of the work item panel on the local preview (scripts/pratonton), Jira light + dark tokens, EN + BM.
# Run: PRATONTON_PORT=4318 PRATONTON_SEED=checked node scripts/pratonton.mjs &   (after npm run bina)
#      ~/ops/autopilot/bin/ujian-pelayar.sh python3 scripts/tangkap-panel.py http://127.0.0.1:4318 docs/bukti/l5
# Prints, per shot, the page width check (scrollWidth <= clientWidth) so overflow is caught with the picture.
import pathlib, sys, urllib.request
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip("/")
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/lp-tangkap")
out.mkdir(parents=True, exist_ok=True)
image = pathlib.Path(__file__).resolve().parent.parent.joinpath("site/public/demo/assets/winter-flight.png").read_bytes()

# name, browser, viewport (None = iPhone 13), theme, locale, link to open, card style, open fix confirm
SHOTS = [
    ("panel-webkit-iphone13-light-en-good", "webkit", None, "light", "en_US", "good", "chat", False),
    ("panel-webkit-iphone13-dark-en-good", "webkit", None, "dark", "en_US", "good", "chat", False),
    ("panel-chromium-640-light-en-good-pro", "chromium", 640, "light", "en_US", "good", "Professional", False),
    ("panel-chromium-640-dark-en-good-feed", "chromium", 640, "dark", "en_US", "good", "Social feed", False),
    ("panel-chromium-640-light-ms-noimage", "chromium", 640, "light", "ms_MY", "no-image", "chat", False),
    ("panel-chromium-640-dark-ms-badutm-fix", "chromium", 640, "dark", "ms_MY", "bad-utm", "chat", True),
    ("panel-webkit-320-light-en-robots", "webkit", 320, "light", "en_US", "robots-blocked", "chat", False),
]
res = []
with sync_playwright() as p:
    for name, bname, width, theme, loc, link, style, fix in SHOTS:
        b = getattr(p, bname).launch()
        opts = dict(p.devices["iPhone 13"]) if width is None else {"viewport": {"width": width, "height": 900}}
        ctx = b.new_context(**opts)
        pg = ctx.new_page()
        pg.route("https://linkproof.sasateguh.com/demo/assets/**", lambda r: r.fulfill(body=image, content_type="image/png"))
        urllib.request.urlopen(urllib.request.Request(f"{base}/__reset?seed=checked", method="POST")).read()
        pg.goto(f"{base}/?theme={theme}&locale={loc}")
        pg.wait_for_selector(".lp-link")
        item = pg.locator(".lp-link").filter(has=pg.locator(f'[title*="/demo/{link}?"]'))
        toggle = item.locator(".lp-link__toggle")
        if toggle.get_attribute("aria-expanded") != "true":
            toggle.click()
        if style != "chat":
            item.get_by_role("radio", name=style).click()
        if fix:
            pg.locator(".lp-fix .lp-btn").click()
            pg.wait_for_selector(".lp-confirm")
        pg.wait_for_timeout(400)
        ok = pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
        f = out / f"{name}.png"
        pg.screenshot(path=str(f), full_page=True)
        res.append((f.name, "no-overflow" if ok else "OVERFLOW"))
        b.close()
for r in res:
    print(*r)
