// First-screen screenshots, the two sizes a judge uses: desktop 1440 (Chromium) and iPhone 13 (WebKit).
//   node scripts/shots.mjs <base-url> <out-dir> [prefix]
// Start the app first (npm run build && npm run start). Shots are viewport-sized on purpose: the first screen is the pitch.
import { chromium, webkit, devices } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const [base = "http://127.0.0.1:3000", out = "shots", prefix = "shot"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const SETTLE_MS = 2500; // the hero stamps land and the checker answers its first demo page
const targets = [
  { name: "desktop", launch: () => chromium.launch(), context: { viewport: { width: 1440, height: 900 } } },
  { name: "iphone", launch: () => webkit.launch(), context: { ...devices["iPhone 13"] } },
];
const pages = [
  { name: "home", path: "/", wait: SETTLE_MS },
  { name: "check", path: "/#check", wait: SETTLE_MS },
  // the numbers table is what a judge compares, so the shot frames it rather than the page title
  { name: "judges", path: "/judges", wait: 500, scrollTo: '[data-testid="judge-guide"] [role="region"]' },
];

for (const target of targets) {
  const browser = await target.launch();
  const context = await browser.newContext(target.context);
  for (const p of pages) {
    const page = await context.newPage();
    await page.goto(base + p.path, { waitUntil: "networkidle" });
    if (p.scrollTo) await page.locator(p.scrollTo).first().evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(p.wait);
    const file = join(out, `${prefix}-${p.name}-${target.name}.png`);
    await page.screenshot({ path: file });
    await page.screenshot({ path: file.replace(".png", "-full.png"), fullPage: true });
    console.log(file);
    await page.close();
  }
  await browser.close();
}
