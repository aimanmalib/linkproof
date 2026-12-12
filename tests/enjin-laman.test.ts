// The site's engine bundle (PELAN W2, D51): it is the engine/ the Jira app runs, it is not stale, and run in the browser way
// (public demo URL → fetcher reading the same path from another origin) it gives exactly the golden report of each demo page.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as engine from "../engine/index";
import * as site from "../src/site/engine";
import type * as Bundle from "../site/lib/engine/linkproof-engine.min.js";
import { bundle, OUT } from "../scripts/enjin-laman.mjs";
import { DEMO_IDS, demoRoutes, SITE_URL } from "./helpers/demo-site";
import { fakeWeb } from "./helpers/fake-web";

// Type drift between the bundle's hand-written .d.ts and the engine = typecheck error here.
const sameReport = (r: engine.Report): Bundle.Report => r;
const sameCheck = (r: Bundle.CheckResult): engine.CheckResult => r as engine.CheckResult;
void sameReport;
void sameCheck;

const ORIGIN = "http://127.0.0.1:3999";

/** window.fetch stand-in: serves the demo routes (keyed by the public URL) at ORIGIN, records what it was asked. */
function originFetch(seen: string[]): site.FetchLike {
  const web = fakeWeb(demoRoutes());
  return async (url, init) => {
    seen.push(url);
    const u = new URL(url);
    expect(u.origin).toBe(ORIGIN);
    const r = await web({ url: `${SITE_URL}${u.pathname}${u.search}`, headers: init.headers, signal: init.signal });
    const parts: Uint8Array[] = [];
    for await (const c of r.body ?? []) parts.push(typeof c === "string" ? new TextEncoder().encode(c) : c);
    const headers = new Headers();
    for (const k of ["content-type", "x-robots-tag"]) if (r.headers.get(k)) headers.set(k, r.headers.get(k)!);
    return new Response(Buffer.concat(parts), { status: r.status, headers });
  };
}

describe("site engine bundle", () => {
  it("the committed bundle equals a fresh build of src/site/engine.ts", async () => {
    expect(readFileSync(OUT, "utf8") === (await bundle())).toBe(true);
  });

  for (const id of DEMO_IDS) {
    it(`${id}: the committed bundle, run the browser way, gives the golden report`, async () => {
      const url = site.sample.urls.find((u) => new URL(u).pathname === `/demo/${id}`)!;
      const seen: string[] = [];
      const built: typeof Bundle = await import("../site/lib/engine/linkproof-engine.min.js");
      const { elapsedMs, ...stable } = await built.checkOnSite(url, SITE_URL, ORIGIN, originFetch(seen));
      expect(elapsedMs).toBeGreaterThanOrEqual(0);
      expect(JSON.stringify(stable, null, 2) + "\n").toBe(readFileSync(new URL(`golden/${id}.json`, import.meta.url), "utf8"));
      expect(seen.every((u) => u.startsWith(ORIGIN))).toBe(true);
    });
  }

  it("a link to another site is never fetched: the browser cannot read it", async () => {
    const seen: string[] = [];
    const r = await site.checkOnSite("https://example.org/page", SITE_URL, ORIGIN, originFetch(seen));
    expect(seen).toEqual([]);
    expect(r.verdict).toBe("fail");
    expect(r.complete).toBe(false);
  });

  it("forbidden browser headers are dropped, accept is kept", async () => {
    let sent: Record<string, string> = {};
    const f = site.siteFetcher(SITE_URL, ORIGIN, async (_u, init) => ((sent = init.headers), new Response("x")));
    await f({ url: `${SITE_URL}/robots.txt`, headers: { "user-agent": "bot", accept: "text/plain" }, signal: new AbortController().signal });
    expect(sent).toEqual({ accept: "text/plain" });
  });

  it("text is the app's locale text in both languages", () => {
    expect(site.text("en", "check.og-image")).not.toBe("check.og-image");
    expect(site.text("ms", "check.og-image")).not.toBe(site.text("en", "check.og-image"));
  });
});
