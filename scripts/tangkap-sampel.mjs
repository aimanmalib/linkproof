// L6 screenshots of «Load sample» / «Remove sample» on the local preview (scripts/pratonton), Jira light + dark, EN + BM,
// 320 px and 640 px. Prints the width check (scrollWidth <= clientWidth) per shot.
// Run: PRATONTON_PORT=4318 PRATONTON_SEED=empty node scripts/pratonton.mjs &   (after npm run bina)
//      node scripts/tangkap-sampel.mjs http://127.0.0.1:4318 docs/bukti/l6     (LP_CHROMIUM=<path> to pick a Chromium binary)
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const base = (process.argv[2] ?? "http://127.0.0.1:4318").replace(/\/$/, "");
const out = process.argv[3] ?? "/tmp/lp-tangkap-l6";
mkdirSync(out, { recursive: true });
const image = readFileSync(new URL("../site/public/demo/assets/winter-flight.png", import.meta.url));

// name, width, theme, locale, step: empty | confirm | removed
const SHOTS = [
  ["sample-320-light-en-empty", 320, "light", "en_US", "empty"],
  ["sample-640-dark-en-empty", 640, "dark", "en_US", "empty"],
  ["sample-640-light-en-confirm", 640, "light", "en_US", "confirm"],
  ["sample-320-dark-ms-confirm", 320, "dark", "ms_MY", "confirm"],
  ["sample-640-light-ms-removed", 640, "light", "ms_MY", "removed"],
];

const browser = await chromium.launch(process.env.LP_CHROMIUM ? { executablePath: process.env.LP_CHROMIUM } : {});
let bad = 0;
for (const [name, width, theme, locale, step] of SHOTS) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.route("https://linkproof.sasateguh.com/demo/assets/**", (r) => r.fulfill({ body: image, contentType: "image/png" }));
  await page.request.post(`${base}/__reset?seed=empty`);
  await page.goto(`${base}/?theme=${theme}&locale=${locale}`);
  await page.locator(".lp-sample button").waitFor();
  if (step !== "empty") {
    await page.locator(".lp-sample button").click();
    await page.waitForFunction(() => document.querySelectorAll(".lp-link[data-verdict]").length === 5, null, { timeout: 20_000 });
    await page.locator(".lp-fix button").click();
    await page.locator(".lp-fix .lp-confirm .lp-btn--primary").click();
    await page.locator(".lp-fix .lp-notice").waitFor();
    await page.locator(".lp-sample button").click();
    await page.locator(".lp-sample .lp-confirm").waitFor();
    if (step === "removed") {
      await page.locator(".lp-sample .lp-confirm .lp-btn--primary").click();
      await page.locator(".lp-sample .lp-notice").waitFor();
    } else await page.locator(".lp-sample .lp-confirm").scrollIntoViewIfNeeded();
  }
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  if (!fits) bad++;
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
  console.log(`${name}: ${fits ? "no overflow" : "OVERFLOW"}`);
  await page.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
