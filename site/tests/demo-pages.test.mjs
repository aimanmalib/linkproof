// Each demo fixture carries exactly the one defect it is named for, and the committed files match the generator.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pages } from "../scripts/demo-pages.mjs";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const demo = JSON.parse(read("data/demo-pages.json"));
const kit = JSON.parse(read("kit.config.json"));
const files = pages(demo, kit.url);
const meta = (html, key) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
const page = (id) => files[`${id}/index.html`];

test("committed public/demo matches scripts/demo-pages.mjs", () => {
  for (const [name, html] of Object.entries(files)) assert.equal(read(`public/demo/${name}`), html, `run: node scripts/demo-pages.mjs (${name})`);
});

test("good: every tag present, absolute https share image, no noindex", () => {
  const html = page("good");
  for (const key of ["og:title", "og:description", "og:url", "og:image", "twitter:card", "description"]) assert.ok(meta(html, key), key);
  assert.match(meta(html, "og:image"), /^https:\/\//);
  assert.doesNotMatch(html, /noindex/);
});

test("no-image: no share image, everything else present", () => {
  const html = page("no-image");
  assert.equal(meta(html, "og:image"), undefined);
  assert.equal(meta(html, "twitter:image"), undefined);
  assert.ok(meta(html, "og:title") && meta(html, "og:description"));
});

test("noindex: robots meta says noindex (the header is in next.config.ts)", () => {
  assert.equal(meta(page("noindex"), "robots"), "noindex");
  assert.match(read("next.config.ts"), /source: "\/demo\/noindex", headers: \[\{ key: "X-Robots-Tag", value: "noindex" \}\]/);
  for (const id of ["good", "no-image", "robots-blocked", "bad-utm"]) assert.equal(meta(page(id), "robots"), undefined, id);
});

test("bad-utm: misspelled key, upper-case key, no utm_medium; other pages carry clean tags", () => {
  const url = new URL(meta(page("bad-utm"), "og:url").replace(/&amp;/g, "&"));
  const keys = [...url.searchParams.keys()];
  assert.ok(keys.includes("utm_sorce"));
  assert.ok(keys.some((k) => k !== k.toLowerCase() && k.toLowerCase().startsWith("utm_")));
  assert.ok(!keys.some((k) => k.toLowerCase() === "utm_medium"));
  for (const id of ["good", "no-image", "noindex", "robots-blocked"]) {
    const cta = page(id).match(/class="cta" href="([^"]*)"/)[1].replace(/&amp;/g, "&");
    assert.deepEqual([...new URL(cta).searchParams.keys()], ["utm_source", "utm_medium", "utm_campaign"], id);
  }
});

test("robots-blocked: the page itself is clean (only robots.txt blocks it)", () => {
  const html = page("robots-blocked");
  assert.ok(meta(html, "og:image"));
  assert.doesNotMatch(html, /noindex/);
});

test("fixtures name no real brand and say they are fictional", () => {
  for (const { id } of demo.pages) assert.match(page(id), /Fictional campaign page/, id);
});
