// The e2e console/network watcher ignores the embedded player's own traffic, and nothing else (helpers.ts watch()).
// Regression: live WebKit run 20 Dec 2026 failed "floor /" on the player document load cancelled by the next goto.
import { test } from "node:test";
import assert from "node:assert/strict";
import { isPlayerTraffic } from "./e2e/player-traffic.ts";

const P = "https://player.example";
const SITE = "https://site.example/";
const base = { mainFrameUrl: SITE, inMainFrame: false, navigation: false };

test("requests made from inside the player frame are the player's", () => {
  assert.equal(isPlayerTraffic({ ...base, url: `${P}/log`, frameUrl: `${P}/embed/x` }, P), true);
});

test("the player document load cancelled by navigation is the player's", () => {
  const t = { ...base, url: `${P}/embed/x`, frameUrl: "", navigation: true, failure: "Load request cancelled" };
  assert.equal(isPlayerTraffic(t, P), true);
  assert.equal(isPlayerTraffic({ ...t, failure: "net::ERR_ABORTED" }, P), true);
  // WebKit's other wording for the same cut (live run, 22 Dec 2026).
  assert.equal(isPlayerTraffic({ ...t, failure: "Frame load interrupted" }, P), true);
});

test("a player document that fails for any other reason is still a problem", () => {
  const t = { ...base, url: `${P}/embed/x`, frameUrl: "", navigation: true, failure: "net::ERR_BLOCKED_BY_RESPONSE" };
  assert.equal(isPlayerTraffic(t, P), false);
  assert.equal(isPlayerTraffic({ ...t, failure: undefined }, P), false);
});

test("the site's own requests, and the player origin loaded by the main frame, are never ignored", () => {
  const cancelled = { url: `${SITE}x.js`, frameUrl: SITE, mainFrameUrl: SITE, inMainFrame: true, navigation: false, failure: "cancelled" };
  assert.equal(isPlayerTraffic(cancelled, P), false);
  assert.equal(isPlayerTraffic({ ...cancelled, url: `${P}/embed/x`, navigation: true }, P), false);
  assert.equal(isPlayerTraffic({ ...base, url: `${P}/embed/x`, frameUrl: "", navigation: true, failure: "cancelled" }, null), false);
});
