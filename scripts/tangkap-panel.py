# Screenshot the built P0 panel light + dark with a stub window.__bridge (stand-in for the Jira host).
# Run: ~/ops/autopilot/bin/ujian-pelayar.sh python3 scripts/tangkap-panel.py static/panel/build  (after npm run bina)
import os, sys, pathlib
from playwright.sync_api import sync_playwright
build = pathlib.Path(sys.argv[1]).resolve()
out = pathlib.Path(os.environ.get("AUTOPILOT_BUKTI_DIR", "/tmp/lp-tangkap"))
# Token values the host injects on enableTheming (ADS light/dark), plus the host surface behind the iframe.
TOK = {
 "light": {"--ds-text": "#172B4D", "--ds-text-subtle": "#44546F", "--ds-border-brand": "#0C66E4", "bg": "#FFFFFF"},
 "dark":  {"--ds-text": "#B6C2CF", "--ds-text-subtle": "#9FADBC", "--ds-border-brand": "#579DFF", "bg": "#22272B"},
}
STUB = """
window.__bridge = { callBridge: async (name) => {
  const m = window.__mode, t = window.__tok;
  if (name === 'enableTheming') { const s = document.documentElement.style;
    for (const [k,v] of Object.entries(t)) if (k.startsWith('--')) s.setProperty(k, v);
    document.documentElement.dataset.colorMode = m; return; }
  if (name === 'getContext') return { locale: window.__loc };
  if (name === 'invoke') return { ok: true };
  return undefined; } };
"""
res = []
with sync_playwright() as p:
    for bname, bt in (("webkit", p.webkit), ("chromium", p.chromium)):
        b = bt.launch()
        for mode in ("light", "dark"):
          for loc in ("en_US", "ms_MY"):
            for osdark in (False, True):
                pg = b.new_page(viewport={"width": 320, "height": 120}, color_scheme="dark" if osdark else "light")
                pg.add_init_script(f"window.__mode={mode!r};window.__tok={TOK[mode]!r};window.__loc={loc!r};" + STUB)
                pg.add_init_script(f"document.addEventListener('DOMContentLoaded',()=>document.body.style.background={TOK[mode]['bg']!r});")
                pg.goto(build.joinpath("index.html").as_uri())
                pg.wait_for_function("document.getElementById('status').dataset.state==='ready'", timeout=5000)
                info = pg.evaluate("""() => { const e=document.getElementById('status'); const cs=getComputedStyle(e);
                  return {color: cs.color, text: e.textContent, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth}; }""")
                f = out / f"panel-{bname}-{mode}-{loc[:2]}{'-osdark' if osdark else ''}.png"
                pg.screenshot(path=str(f))
                res.append((f.name, info))
                pg.close()
        b.close()
for r in res: print(r)
