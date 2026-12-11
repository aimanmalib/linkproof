// robots.txt blocks link-preview bots from /demo/robots-blocked ONLY (RFC 9309 longest match); everything else stays open,
// including / (the waiting page must keep its share card) and the demo share image.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { robotsRules } from "../lib/robots-rules.ts";
import { robotsAllows } from "../lib/robots-match.ts";

const demo = JSON.parse(readFileSync(new URL("../data/demo-pages.json", import.meta.url), "utf8"));
const rules = robotsRules(demo);

test("there is a preview-bot list", () => {
  assert.ok(demo.previewBots.length >= 5);
});

test("preview bots are blocked from the robots-blocked demo page only", () => {
  const open = ["/", "/launch", "/og.png", "/icon.svg", "/demo", "/demo/", demo.image, ...demo.pages.filter((p) => p.id !== "robots-blocked").map((p) => `${demo.base}/${p.id}`)];
  for (const bot of demo.previewBots) {
    assert.equal(robotsAllows(rules, bot, `${demo.base}/robots-blocked`), false, bot);
    for (const path of open) assert.equal(robotsAllows(rules, bot, path), true, `${bot} ${path}`);
  }
});

test("other crawlers may read the robots-blocked page", () => {
  assert.equal(robotsAllows(rules, "SomeSearchBot", `${demo.base}/robots-blocked`), true);
  assert.equal(robotsAllows(rules, "SomeSearchBot", "/dev"), false);
});

test("matcher: longest rule wins, allow wins a tie, * and $ work, agent match ignores case", () => {
  const r = [{ userAgent: "Bot", allow: ["/a/b", "/x$", "/t"], disallow: ["/a", "/*.pdf", "/t"] }];
  assert.equal(robotsAllows(r, "bot", "/a/c"), false);
  assert.equal(robotsAllows(r, "bot", "/a/b/c"), true);
  assert.equal(robotsAllows(r, "bot", "/files/z.pdf"), false);
  assert.equal(robotsAllows(r, "bot", "/x"), true);
  assert.equal(robotsAllows(r, "bot", "/t"), true);
  assert.equal(robotsAllows(r, "other", "/a"), true); // no group for it and no * group: allowed
});
