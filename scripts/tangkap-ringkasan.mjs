// L7 screenshots of the project summary page on the local preview (scripts/pratonton /summary/), Jira light + dark, EN + BM,
// 320, 640 and 1280 px, all links and the «Failing» filter. Prints the width check (scrollWidth <= clientWidth) per shot.
// Run: PRATONTON_PORT=4318 PRATONTON_SEED=checked node scripts/pratonton.mjs &   (after npm run bina)
//      node scripts/tangkap-ringkasan.mjs http://127.0.0.1:4318 docs/bukti/l7  (LP_BROWSER=webkit|chromium, default chromium)
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium, webkit } from "@playwright/test";

const base = (process.argv[2] ?? "http://127.0.0.1:4318").replace(/\/$/, "");
const out = process.argv[3] ?? "/tmp/lp-tangkap-l7";
mkdirSync(out, { recursive: true });

// name, width, theme, locale, seed, filter (all | fail | …)
const SHOTS = [
  ["summary-1280-light-en-all", 1280, "light", "en_US", "checked", "all"],
  ["summary-1280-dark-en-all", 1280, "dark", "en_US", "checked", "all"],
  ["summary-640-light-ms-fail", 640, "light", "ms_MY", "checked", "fail"],
  ["summary-320-dark-en-all", 320, "dark", "en_US", "checked", "all"],
  ["summary-320-light-ms-all", 320, "light", "ms_MY", "checked", "all"],
  ["summary-640-dark-en-empty", 640, "dark", "en_US", "empty", "all"],
];

const engine = process.env.LP_BROWSER === "webkit" ? webkit : chromium;
const browser = await engine.launch(process.env.LP_CHROMIUM && engine === chromium ? { executablePath: process.env.LP_CHROMIUM } : {});
let bad = 0;
for (const [name, width, theme, locale, seed, filter] of SHOTS) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.request.post(`${base}/__reset?seed=${seed}`);
  await page.goto(`${base}/summary/?theme=${theme}&locale=${locale}`);
  await page.locator(seed === "empty" ? ".lp-sum__empty" : ".lp-table").waitFor();
  if (filter !== "all") await page.locator(`.lp-filter__opt[data-filter="${filter}"]`).click();
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  if (!fits) bad++;
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
  console.log(`${name}: ${fits ? "no overflow" : "OVERFLOW"}`);
  await page.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
