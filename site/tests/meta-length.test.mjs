// The site's own description must pass Linkproof's preview-text check (J6a corpus flagged description-long).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const max = read("../../config/checks.json").text.descriptionMaxChars.value;
const name = read("../kit.config.json").name;

for (const lang of ["en", "ms"]) {
  test(`${lang} site description fits the share-card limit`, () => {
    const msgs = read(`../messages/${lang}.json`);
    // every *description* message at any depth; placeholders filled with their longest real value
    const descs = [];
    const walk = (o) => { for (const [k, v] of Object.entries(o)) {
      if (v && typeof v === "object") walk(v);
      else if (typeof v === "string" && /description/i.test(k)) descs.push(v);
    } };
    walk(msgs);
    assert.ok(descs.length >= 2);
    for (const d of descs) {
      const text = d.replaceAll("{name}", name).replaceAll("{date}", "22 September 2026");
      assert.ok([...text].length <= max, `${lang}: ${[...text].length} > ${max}: ${d}`);
    }
  });
}
