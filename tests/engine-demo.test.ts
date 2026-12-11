// Golden files: the exact report for each of the five demo pages (PRD §6 «5 demo pages give exact results»).
// Update after an intended change: npx vitest run tests/engine-demo.test.ts -u (then read the diff).
import { describe, expect, it } from "vitest";
import demoPages from "../site/data/demo-pages.json";
import { checkUrl, defaultConfig } from "../engine/index";
import { campaignUrl, DEMO_IDS, demoRoutes, SITE_URL } from "./helpers/demo-site";
import { fakeWeb } from "./helpers/fake-web";

// The one check each page exists to fail (site/data/demo-pages.json «defect»).
const DEFECT: Record<string, string[]> = {
  good: [],
  "no-image": ["og-image"],
  noindex: ["noindex"],
  "robots-blocked": ["robots-preview"],
  "bad-utm": ["utm"],
};

async function report(id: string) {
  const r = await checkUrl(campaignUrl(id), { fetcher: fakeWeb(demoRoutes()) });
  const { elapsedMs, ...stable } = r;
  expect(elapsedMs).toBeGreaterThanOrEqual(0);
  return stable;
}

describe("five demo pages", () => {
  it("covers exactly the pages the site publishes", () => {
    expect(Object.keys(DEFECT).sort()).toEqual([...DEMO_IDS].sort());
  });

  for (const id of Object.keys(DEFECT)) {
    it(`${id}: fails exactly its one defect, everything else passes`, async () => {
      const r = await report(id);
      expect(r.complete).toBe(true);
      expect(r.results.map((x) => x.id)).toEqual(["http-status", "og-text", "og-image", "twitter-card", "noindex", "robots-preview", "utm"]);
      expect(r.results.filter((x) => x.verdict !== "pass").map((x) => x.id)).toEqual(DEFECT[id]);
      expect(r.verdict).toBe(DEFECT[id]!.length ? "fail" : "pass");
    });

    it(`${id}: matches its golden file`, async () => {
      await expect(JSON.stringify(await report(id), null, 2) + "\n").toMatchFileSnapshot(`golden/${id}.json`);
    });
  }

  it("noindex page is caught by BOTH the meta tag and the X-Robots-Tag header", async () => {
    const r = await report("noindex");
    const codes = r.results.find((x) => x.id === "noindex")!.findings.map((f) => f.code);
    expect(codes).toEqual(["noindex.meta", "noindex.header"]);
  });

  it("bad-utm page reports the typo, the capitals and the missing medium", async () => {
    const utm = (await report("bad-utm")).results.find((x) => x.id === "utm")!;
    expect(utm.findings.map((f) => [f.code, f.params?.key])).toEqual([
      ["utm.misspelled", "utm_sorce"],
      ["utm.uppercase-key", "UTM_Campaign"],
      ["utm.uppercase-value", "UTM_Campaign"],
      ["utm.missing", "utm_medium"],
    ]);
  });

  it("D22: config preview bots include every bot the site's robots.txt names", () => {
    const engine = defaultConfig.robots.previewBots.map((b) => b.toLowerCase());
    for (const bot of demoPages.previewBots) expect(engine).toContain(bot.toLowerCase());
  });

  it("every demo URL lives on the site the app samples", () => {
    for (const id of DEMO_IDS) expect(campaignUrl(id).startsWith(`${SITE_URL}/demo/${id}?`)).toBe(true);
  });
});
