// Path breaking for the judges table without regex lookbehind (Safari < 16.4 cannot parse `(?<=`).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathParts } from "../lib/path-parts.ts";

test("a path breaks after each slash, never inside a segment", () => {
  assert.deepEqual(pathParts("/demo/robots-blocked"), ["/", "demo/", "robots-blocked"]);
  assert.deepEqual(pathParts("/demo/"), ["/", "demo/"]);
  assert.deepEqual(pathParts("plain"), ["plain"]);
  assert.deepEqual(pathParts(""), [""]);
  assert.equal(pathParts("/a//b/").join(""), "/a//b/");
});

test("site sources carry no regex lookbehind", () => {
  for (const f of ["../components/judges/guide.tsx", "../lib/path-parts.ts"]) {
    const src = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.ok(!/\(\?<[=!]/.test(src), `${f} uses lookbehind`);
  }
});
