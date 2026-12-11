// Writes the five demo fixture pages (public/demo/<id>/index.html) and the /demo/ index from data/demo-pages.json.
//   node scripts/demo-pages.mjs           write
//   node scripts/demo-pages.mjs --check   fail when a committed page differs (run by `npm test`)
// The pages are test fixtures for the Jira app: a fictional brand, English only (docs/02-DECISIONS.md D20), and each page
// carries exactly ONE defect. The X-Robots-Tag header of the noindex page is set in next.config.ts, robots.txt in app/robots.ts.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(join(root, file), "utf8"));

const BRAND = "Marrowby Kites";
const TITLE = "Winter Flight: kites built for the monsoon wind";
const DESCRIPTION = "Twelve kites, one long weekend on the beach at Teluk Marrow. Order by 20 December and they arrive before the wind turns.";
// bad-utm: misspelled key (utm_sorce), upper-case key (UTM_Campaign), and no utm_medium at all.
const BAD_UTM = "utm_sorce=newsletter&UTM_Campaign=Winter-Flight";
const GOOD_UTM = "utm_source=newsletter&utm_medium=email&utm_campaign=winter-flight";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function pages(demo, siteUrl) {
  const abs = (path) => `${siteUrl.replace(/\/$/, "")}${path}`;
  const image = abs(demo.image);
  const out = {};
  for (const { id } of demo.pages) {
    const path = `${demo.base}/${id}`;
    const campaignUrl = `${abs(path)}?${id === "bad-utm" ? BAD_UTM : GOOD_UTM}`;
    const canonical = id === "bad-utm" ? campaignUrl : abs(path);
    const head = [
      `<meta charset="utf-8">`,
      `<meta name="viewport" content="width=device-width, initial-scale=1">`,
      `<title>${esc(TITLE)} | ${BRAND}</title>`,
      `<meta name="description" content="${esc(DESCRIPTION)}">`,
      id === "noindex" ? `<meta name="robots" content="noindex">` : null,
      `<link rel="canonical" href="${esc(canonical)}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="${BRAND}">`,
      `<meta property="og:title" content="${esc(TITLE)}">`,
      `<meta property="og:description" content="${esc(DESCRIPTION)}">`,
      `<meta property="og:url" content="${esc(canonical)}">`,
      ...(id === "no-image"
        ? [`<meta name="twitter:card" content="summary">`]
        : [
            `<meta property="og:image" content="${image}">`,
            `<meta property="og:image:width" content="1200">`,
            `<meta property="og:image:height" content="630">`,
            `<meta property="og:image:alt" content="Six kites over a beach at dusk">`,
            `<meta name="twitter:card" content="summary_large_image">`,
            `<meta name="twitter:image" content="${image}">`,
          ]),
      `<meta name="twitter:title" content="${esc(TITLE)}">`,
      `<meta name="twitter:description" content="${esc(DESCRIPTION)}">`,
      `<link rel="stylesheet" href="${demo.base}/assets/demo.css">`,
    ].filter(Boolean);
    out[`${id}/index.html`] = `<!doctype html>
<html lang="en">
<head>
${head.map((line) => `  ${line}`).join("\n")}
</head>
<body>
  <header class="bar"><span class="brand">${BRAND}</span></header>
  <main>
    <img class="hero" src="${demo.image}" width="1200" height="630" alt="Six kites over a beach at dusk">
    <h1>${esc(TITLE)}</h1>
    <p>${esc(DESCRIPTION)}</p>
    <p><a class="cta" href="${esc(campaignUrl)}">See the twelve kites</a></p>
  </main>
  <footer>Fictional campaign page. ${BRAND} does not exist; this page is a Linkproof test fixture (<code>${id}</code>).</footer>
</body>
</html>
`;
  }
  const list = demo.pages.map(({ id, defect }) => `      <li><a href="${demo.base}/${id}"><code>${demo.base}/${id}</code></a> ${esc(defect === "none" ? "every check passes" : defect)}</li>`);
  out["index.html"] = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Linkproof demo pages</title>
  <meta name="description" content="Five fictional campaign pages, each with one deliberate defect, used to demonstrate Linkproof.">
  <link rel="stylesheet" href="${demo.base}/assets/demo.css">
</head>
<body>
  <main>
    <h1>Linkproof demo pages</h1>
    <p>Five fictional campaign pages. Each one has exactly one deliberate defect for Linkproof to find.</p>
    <ul class="list">
${list.join("\n")}
    </ul>
  </main>
</body>
</html>
`;
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const demo = read("data/demo-pages.json");
  const files = pages(demo, read("kit.config.json").url);
  const dir = join(root, "public", "demo");
  const stale = [];
  for (const [name, html] of Object.entries(files)) {
    const file = join(dir, name);
    if (process.argv.includes("--check")) {
      if (!existsSync(file) || readFileSync(file, "utf8") !== html) stale.push(name);
    } else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, html);
    }
  }
  if (stale.length) {
    console.error(`public/demo is stale (${stale.join(", ")}). Run: node scripts/demo-pages.mjs`);
    process.exit(1);
  }
  if (!process.argv.includes("--check")) console.log(`wrote ${Object.keys(files).length} files in public/demo`);
}
