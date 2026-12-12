// The launch switch (lib/launch.ts): waiting page before site.publicAt, preview token, demo pages always open.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decide, isPublic, nowMs, tokenMatches } from "../lib/launch.ts";

const kit = JSON.parse(readFileSync(new URL("../kit.config.json", import.meta.url), "utf8"));
const AT = "2026-12-21T20:00:00Z";
const before = Date.parse(AT) - 1;
const after = Date.parse(AT);
const base = { pathname: "/", search: "", cookie: undefined, token: "s3cret-token", publicAt: AT, now: before };

test("launch is Tuesday 22 December 04:00 Malaysia time", () => {
  assert.equal(kit.site.publicAt, AT);
  assert.equal(Date.parse(kit.site.publicAt), Date.parse("2026-12-22T04:00:00+08:00"));
});

test("the clock flips exactly at publicAt; a broken date keeps the site closed", () => {
  assert.equal(isPublic(AT, before), false);
  assert.equal(isPublic(AT, after), true);
  assert.equal(isPublic("not a date", after + 1e12), false);
});

test("SITE_NOW overrides the clock only when it is a valid date", () => {
  assert.equal(nowMs({ SITE_NOW: "2027-01-01T00:00:00Z" }), Date.parse("2027-01-01T00:00:00Z"));
  const real = nowMs({ SITE_NOW: "garbage" });
  assert.ok(Math.abs(real - Date.now()) < 5000);
});

test("before launch every page shows the waiting page", () => {
  for (const pathname of ["/", "/try", "/stage", "/dev", "/anything"]) {
    assert.deepEqual(decide({ ...base, pathname }), { kind: "waiting" }, pathname);
  }
});

test("demo pages and the waiting page itself are always open", () => {
  for (const now of [before, after - 1]) {
    for (const pathname of ["/demo", "/demo/good", "/demo/robots-blocked", "/launch"]) {
      assert.deepEqual(decide({ ...base, pathname, now }), { kind: "open" }, pathname);
    }
  }
  // a path that only starts with the same letters is not a demo page
  assert.deepEqual(decide({ ...base, pathname: "/demonstration" }), { kind: "waiting" });
});

test("privacy and support pages are open before launch: the app listing links to them", () => {
  for (const pathname of ["/privacy", "/support"]) {
    assert.deepEqual(decide({ ...base, pathname }), { kind: "open" }, pathname);
    assert.deepEqual(decide({ ...base, pathname, now: after }), { kind: "open" }, pathname);
  }
  assert.deepEqual(decide({ ...base, pathname: "/privacy-extra" }), { kind: "waiting" });
});

test("a valid ?preview= grants the cookie and drops the token from the address", () => {
  assert.deepEqual(decide({ ...base, search: "?preview=s3cret-token" }), { kind: "grant", location: "/" });
  assert.deepEqual(decide({ ...base, pathname: "/try", search: "?lang=ms&preview=s3cret-token" }), { kind: "grant", location: "/try?lang=ms" });
});

test("a wrong or missing token never opens the site", () => {
  assert.deepEqual(decide({ ...base, search: "?preview=wrong-token!" }), { kind: "waiting" });
  assert.deepEqual(decide({ ...base, cookie: "wrong" }), { kind: "waiting" });
  // no token configured on the server: an empty cookie or parameter must not match
  assert.deepEqual(decide({ ...base, token: undefined, cookie: "" }), { kind: "waiting" });
  assert.deepEqual(decide({ ...base, token: "", search: "?preview=" }), { kind: "waiting" });
  assert.equal(tokenMatches("", ""), false);
});

test("the preview cookie opens every page before launch", () => {
  assert.deepEqual(decide({ ...base, pathname: "/try", cookie: "s3cret-token" }), { kind: "open" });
});

test("after launch the site is open to all and the waiting page sends people home", () => {
  assert.deepEqual(decide({ ...base, now: after }), { kind: "open" });
  assert.deepEqual(decide({ ...base, pathname: "/try", now: after }), { kind: "open" });
  assert.deepEqual(decide({ ...base, pathname: "/launch", now: after }), { kind: "home" });
});
