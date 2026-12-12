// Renders the two images of the Marketplace listing form (D55), sizes from docs/marketplace/limits.json:
//   docs/marketplace/logo.png    app logo, from the brand mark site/app/icon.svg
//   docs/marketplace/banner.png  listing banner: brand, tagline (listing.json) and the real report of the fictional demo page
//                                /demo/bad-utm (tests/golden/bad-utm.json: share card + one line per check, the one fail in accent)
// Colours and fonts are the site's own tokens (site/app/tokens.css, site/public/fonts); no third-party marks.
// Needs Chromium: on the host run it through ~/ops/autopilot/bin/ujian-pelayar.sh node scripts/marketplace-aset.mjs
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const json = (p) => JSON.parse(read(p));
const out = join(root, "docs", "marketplace");

const listing = json("docs/marketplace/listing.json");
const limits = json("docs/marketplace/limits.json");
const report = json("tests/golden/bad-utm.json");
const en = json("locales/en.json");
const tokens = read("site/app/tokens.css");
const icon = read("site/app/icon.svg");
const file = (p) => pathToFileURL(join(root, p)).href;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const shell = (body, css) => `<!doctype html><html><head><meta charset="utf-8"><style>
${tokens}
@font-face { font-family: Figtree; src: url("${file("site/public/fonts/figtree-latin.woff2")}") format("woff2"); font-weight: 300 900; }
@font-face { font-family: "Geist Mono"; src: url("${file("site/public/fonts/geist-mono-latin.woff2")}") format("woff2"); font-weight: 100 900; }
html, body { margin: 0; background: var(--background); }
${css}
</style></head><body>${body}</body></html>`;

// The share image is the demo page's own file; the report points at its public address, the render reads it from the repo.
const image = file(`site/public${new URL(report.preview.image).pathname}`);
const rows = report.results
  .map((r) => `<li class="${r.verdict}"><span>${esc(en[`check.${r.id}`])}</span><b>${esc(en[`verdict.${r.verdict}`])}</b></li>`)
  .join("");

const banner = shell(
  `<div class="banner">
    <div class="left">
      <div class="brand">${icon}<span>${esc(listing.name)}</span></div>
      <h1>${esc(listing.tagline)}</h1>
      <p class="url">${esc(new URL(report.url).host + new URL(report.url).pathname)}</p>
    </div>
    <div class="right">
      <div class="card">
        <img src="${image}" alt="">
        <div class="text">
          <p class="host">${esc(report.preview.host)}</p>
          <p class="title">${esc(report.preview.title)}</p>
        </div>
      </div>
      <ul>${rows}</ul>
    </div>
  </div>`,
  `.banner { width: ${limits.banner.width}px; height: ${limits.banner.height}px; box-sizing: border-box; padding: 44px 56px;
     display: grid; grid-template-columns: 1fr 430px; gap: 56px; color: var(--foreground); font-family: var(--font-display); }
   .left { display: flex; flex-direction: column; }
   .brand { display: flex; align-items: center; gap: 12px; font-size: 30px; font-weight: 700; letter-spacing: -0.02em; }
   .brand svg { width: 44px; height: 44px; }
   h1 { font-size: 58px; line-height: 1; letter-spacing: -0.035em; font-weight: 700; margin: auto 0 0; }
   .url { font-family: var(--font-data); font-size: 18px; margin: 28px 0 0; }
   .right { align-self: center; }
   .card { border: 2px solid var(--foreground); border-radius: 16px; overflow: hidden; }
   .card img { display: block; width: 100%; height: 132px; object-fit: cover; border-bottom: 2px solid var(--foreground); }
   .text { padding: 12px 16px 14px; }
   .host { font-family: var(--font-data); font-size: 14px; margin: 0; }
   .title { font-size: 19px; font-weight: 650; line-height: 1.2; margin: 4px 0 0; }
   ul { list-style: none; padding: 0; margin: 14px 0 0; border-top: 2px solid var(--foreground); font-size: 15px; }
   li { display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid var(--border); }
   b { font-family: var(--font-data); font-weight: 600; }
   li.fail b { color: var(--primary-foreground); background: var(--primary); padding: 0 8px; border-radius: 4px; }`,
);
const logo = shell(
  `<div class="logo">${icon}</div>`,
  `.logo svg { display: block; width: ${limits.logo.width}px; height: ${limits.logo.height}px; }`,
);

const jobs = [
  { html: logo, name: listing.images.logo, size: limits.logo },
  { html: banner, name: listing.images.banner, size: limits.banner },
];

const { chromium } = createRequire(import.meta.url)("playwright");
const dir = mkdtempSync(join(tmpdir(), "linkproof-marketplace-"));
const browser = await chromium.launch();
try {
  for (const job of jobs) {
    const { width, height } = job.size;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const html = join(dir, `${job.name}.html`);
    writeFileSync(html, job.html);
    await page.goto(pathToFileURL(html).href);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth);
    if (overflow) throw new Error(`${job.name}: content larger than ${width}×${height}`);
    writeFileSync(join(out, job.name), await page.screenshot({ clip: { x: 0, y: 0, width, height } }));
    await page.close();
    console.log(`docs/marketplace/${job.name} ${width}×${height}`);
  }
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
