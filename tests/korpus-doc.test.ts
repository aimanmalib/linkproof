// J6a: docs/TEST-RESULTS.md «Real pages» is generated from docs/bukti/korpus/results.json (scripts/korpus.mjs), never stale;
// the results cover exactly the corpus list, every link was answered within the configured limit, and the Node fetcher hands
// redirects back to the engine (it never follows them itself).
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CHECK_IDS } from "../engine";
import checks from "../config/checks.json";
import { aggregate, apply, corpusUrls, DOC, END, impact, nodeFetcher, render, RESULTS, START } from "../scripts/korpus.mjs";

const read = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");
const data = JSON.parse(read(RESULTS));

describe("house corpus (J6a)", () => {
  it("TEST-RESULTS carries the generated block (run node scripts/korpus.mjs --write)", () => {
    const doc = read(DOC);
    expect(doc.slice(doc.indexOf(START), doc.indexOf(END) + END.length)).toBe(render(data));
  });

  it("results cover exactly the corpus list, in order, all https house pages", () => {
    const urls = corpusUrls();
    expect(data.reports.map((r: { url: string }) => r.url)).toEqual(urls);
    for (const u of urls) expect(new URL(u).hostname).toMatch(/(^|\.)sasateguh\.com$/);
  });

  it("every link answered within the configured limit, with every check reported", () => {
    for (const r of data.reports) {
      expect(r.elapsedMs).toBeLessThanOrEqual(checks.fetch.timeoutMs.value);
      if (r.complete) expect(r.results.map((x: { id: string }) => x.id)).toEqual(CHECK_IDS);
    }
  });

  it("aggregate counts add up and the summary sentence uses them", () => {
    const a = aggregate(data);
    for (const c of a.perCheck) expect(c.pass + c.warn + c.fail + c.notRun).toBe(a.links);
    expect(a.pages.pass + a.pages.warn + a.pages.fail).toBe(a.links);
    expect(impact(a)).toContain(`On ${a.links} live public pages`);
    expect(impact(a)).toContain(`flagged ${a.pages.fail} with a failing check`);
  });

  it("a changed number in the document is caught", () => {
    const doc = apply(read(DOC), render(data));
    const tampered = doc.replace(/\| (\d+) \| (\d+) \| (\d+) \| (\d+) \|/, (_m, p, w, f, n) => `| ${p} | ${w} | ${Number(f) + 1} | ${n} |`);
    expect(tampered).not.toBe(doc);
    expect(tampered.slice(tampered.indexOf(START), tampered.indexOf(END) + END.length)).not.toBe(render(data));
  });

  it("the Node fetcher asks for manual redirects and passes the stream through", async () => {
    let seen: RequestInit | undefined;
    const body = new ReadableStream();
    const fake = async (_u: string, init: RequestInit) => {
      seen = init;
      return new Response(body, { status: 301, headers: { location: "https://x.sasateguh.com/b" } });
    };
    const res = await nodeFetcher(fake as typeof fetch)({ url: "https://x.sasateguh.com/", headers: { a: "b" }, signal: new AbortController().signal });
    expect(seen?.redirect).toBe("manual");
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://x.sasateguh.com/b");
  });
});
