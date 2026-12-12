// Renders the site's raster images from HTML + the generated tokens, with no Next build:
//   public/og.png                          share card of the site (1200×630)
//   public/demo/assets/winter-flight.png   share image of the fictional demo campaign (1200×630)
//   app/apple-icon.png                     home-screen icon (180×180) from app/icon.svg
//   public/favicon.ico                     48×48 PNG inside an ICO, from app/icon.svg (asked for by any page without
//                                          its own icon link, e.g. the static /demo/ fixtures)
// Run through the shared browser queue on the host: ~/ops/autopilot/bin/ujian-pelayar.sh node scripts/gambar.mjs [out…]
// Naming outputs renders only those (e.g. `public/favicon.ico`): winter-flight.png is pinned by the engine golden files
// (its byte size is in a check message), so do not re-render it by accident.
// Share images over 300 KB are dropped by some chat apps: the script fails if one is larger.
import { chromium } from "@playwright/test";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pngToIco } from "./ico.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const MAX_BYTES = 300 * 1024;
const tokens = readFileSync(join(root, "app", "tokens.css"), "utf8");
const icon = readFileSync(join(root, "app", "icon.svg"), "utf8");
const en = JSON.parse(readFileSync(join(root, "messages", "en.json"), "utf8"));
const kit = JSON.parse(readFileSync(join(root, "kit.config.json"), "utf8"));
const font = (file) => pathToFileURL(join(root, "public", "fonts", file)).href;

const shell = (body, css) => `<!doctype html><html><head><meta charset="utf-8"><style>
${tokens}
@font-face { font-family: Figtree; src: url("${font("figtree-latin.woff2")}") format("woff2"); font-weight: 300 900; }
@font-face { font-family: "Geist Mono"; src: url("${font("geist-mono-latin.woff2")}") format("woff2"); font-weight: 100 900; }
html, body { margin: 0; }
${css}
</style></head><body>${body}</body></html>`;

const checks = Object.values(en.launch.checks);
const ogSite = shell(
  `<div class="card">
    <div class="left">
      <div class="brand">${icon}<span>${kit.name}</span></div>
      <h1>${en.launch.title}</h1>
      <p class="host">${new URL(kit.url).host}</p>
    </div>
    <div class="right">
      <div class="preview"><div class="img"></div><div class="lines"><i></i><i></i><i class="short"></i></div></div>
      <ul>${checks.map((c) => `<li><span>${c}</span><b>${en.launch.pass}</b></li>`).join("")}</ul>
    </div>
  </div>`,
  `.card { width: 1200px; height: 630px; box-sizing: border-box; padding: 64px; display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 56px;
     background: var(--background); color: var(--foreground); font-family: var(--font-display); }
   .brand { display: flex; align-items: center; gap: 14px; font-size: 34px; font-weight: 700; letter-spacing: -0.02em; }
   .brand svg { width: 48px; height: 48px; }
   h1 { font-size: 72px; line-height: 0.98; letter-spacing: -0.035em; margin: 56px 0 0; font-weight: 700; }
   .host { font-family: var(--font-data); font-size: 22px; margin: 40px 0 0; }
   .right { align-self: center; }
   .preview { border: 2px solid var(--foreground); border-radius: 18px; overflow: hidden; background: var(--background); }
   .img { height: 150px; background: var(--accent); border-bottom: 2px solid var(--foreground); }
   .lines { padding: 18px; display: grid; gap: 10px; }
   .lines i { display: block; height: 14px; border-radius: 7px; background: var(--border); }
   .lines i:first-child { background: var(--foreground); width: 80%; }
   .lines .short { width: 55%; }
   ul { list-style: none; padding: 0; margin: 22px 0 0; border-top: 2px solid var(--foreground); font-size: 21px; }
   li { display: flex; justify-content: space-between; padding: 9px 0; border-bottom: 1px solid var(--border); }
   b { font-family: var(--font-data); font-weight: 600; }
   li:last-child b { color: var(--foreground); }`,
);

// The fictional campaign's own look (its palette lives in public/demo/assets/demo.css, not in Linkproof's tokens).
const kite = (x, y, s, r, fill, tail) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 -60 L38 0 L0 70 L-38 0 Z" fill="${fill}" stroke="#12343b" stroke-width="3"/><path d="M0 -60 V70 M-38 0 H38" stroke="#12343b" stroke-width="2" opacity=".55"/><path d="M0 70 q 18 40 -6 80 q -20 40 10 80" fill="none" stroke="${tail}" stroke-width="4" stroke-linecap="round"/></g>`;
const ogDemo = shell(
  `<svg class="art" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#f6efe3"/>
    <rect y="0" width="1200" height="420" fill="#f3d9b1"/>
    <circle cx="930" cy="330" r="120" fill="#e8a33d"/>
    <path d="M0 420 H1200 V630 H0 Z" fill="#12343b"/>
    <path d="M0 470 C 200 450 380 500 600 476 S 1000 452 1200 480 V630 H0 Z" fill="#1d4a52"/>
    <path d="M0 540 C 240 520 460 560 700 540 S 1040 520 1200 546 V630 H0 Z" fill="#f6efe3"/>
    ${kite(170, 150, 1.1, -12, "#e8a33d", "#12343b")}
    ${kite(360, 95, 0.8, 8, "#c4432b", "#12343b")}
    ${kite(560, 170, 1.25, -4, "#12343b", "#c4432b")}
    ${kite(760, 90, 0.7, 14, "#f6efe3", "#12343b")}
    ${kite(1060, 130, 0.9, -18, "#c4432b", "#e8a33d")}
    ${kite(280, 300, 0.6, 20, "#f6efe3", "#c4432b")}
    <text x="64" y="600" font-family="Georgia, serif" font-size="44" fill="#12343b" font-weight="700">Marrowby Kites: Winter Flight</text>
  </svg>`,
  `.art { display: block; width: 1200px; height: 630px; }`,
);
const iconAt = (px) => shell(`<div class="icon">${icon}</div>`, `.icon svg { width: ${px}px; height: ${px}px; display: block; }`);
const FAVICON_PX = 48;


const jobs = [
  { html: ogSite, out: "public/og.png", size: [1200, 630], limit: true },
  { html: ogDemo, out: "public/demo/assets/winter-flight.png", size: [1200, 630], limit: true },
  { html: iconAt(180), out: "app/apple-icon.png", size: [180, 180], limit: false },
  { html: iconAt(FAVICON_PX), out: "public/favicon.ico", size: [FAVICON_PX, FAVICON_PX], limit: false, ico: true },
];

const only = process.argv.slice(2);
const unknown = only.filter((o) => !jobs.some((j) => j.out === o));
if (unknown.length) {
  console.error(`unknown output(s): ${unknown.join(", ")}; known: ${jobs.map((j) => j.out).join(", ")}`);
  process.exit(2);
}
const dir = mkdtempSync(join(tmpdir(), "linkproof-gambar-"));
const browser = await chromium.launch();
let failed = false;
try {
  for (const [i, job] of jobs.entries()) {
    if (only.length && !only.includes(job.out)) continue;
    const [width, height] = job.size;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const file = join(dir, `${i}.html`);
    writeFileSync(file, job.html);
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(() => document.fonts.ready);
    const out = join(root, job.out);
    mkdirSync(dirname(out), { recursive: true });
    const png = await page.screenshot({ clip: { x: 0, y: 0, width, height } });
    writeFileSync(out, job.ico ? pngToIco(png, width) : png);
    await page.close();
    const bytes = statSync(out).size;
    console.log(`${job.out} ${Math.round(bytes / 1024)} KB`);
    if (job.limit && bytes > MAX_BYTES) {
      console.error(`${job.out} is over ${MAX_BYTES / 1024} KB`);
      failed = true;
    }
  }
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
if (failed) process.exit(1);
