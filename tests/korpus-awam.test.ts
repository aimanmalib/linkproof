// JG9: docs/TEST-RESULTS.md «Public pages» is generated from docs/bukti/korpus-awam/results.json (scripts/korpus.mjs), never
// stale; the raw data holds ranks and URL hashes only (no host, URL or brand name); the sample is the seeded draw sample.json
// names; ≥ 300 pages answered; the robots gate keeps a closed site unfetched and the engine reuses the gate's robots.txt.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as e from "../engine";
import { DOC } from "../scripts/korpus.mjs";
import {
  aggregatePublic, applyPublic, checkPublic, PUBLIC_END, PUBLIC_RESULTS, PUBLIC_START, publicImpact, renderPublic, SAMPLE, sampleRanks, sha256,
} from "../scripts/korpus-awam.mjs";

const read = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");
const raw = read(PUBLIC_RESULTS);
const data = JSON.parse(raw);
const sample = JSON.parse(read(SAMPLE));
const en = JSON.parse(read("locales/en.json"));
const block = (doc: string) => doc.slice(doc.indexOf(PUBLIC_START), doc.indexOf(PUBLIC_END) + PUBLIC_END.length);

describe("public pages (JG9)", () => {
  it("TEST-RESULTS carries the generated block (run node scripts/korpus.mjs --write)", () => {
    expect(block(read(DOC))).toBe(renderPublic(data, sample, en));
  });

  it("raw results hold no URL, host or page text: rank + sha256 + verdicts only", () => {
    expect(raw).not.toContain("://");
    expect(raw).not.toMatch(/\.(com|net|org|io|co|edu|gov)\b/i);
    for (const p of data.pages) {
      expect(p.urlSha256).toMatch(/^[0-9a-f]{64}$/);
      expect(typeof p.answered).toBe("boolean");
      for (const r of p.results) expect(Object.keys(r).sort()).toEqual(["id", "reason", "verdict"]);
    }
  });

  it("the pages are exactly the seeded sample, one run each, and the sample is the seeded draw", () => {
    expect(data.pages.map((p: { rank: number }) => p.rank)).toEqual([...sample.ranks].sort((a: number, b: number) => a - b));
    expect(sample.ranks).toEqual(sampleRanks(sample.seed, sample.n, sample.maxRank));
    expect(data.csvSha256).toBe(sample.csvSha256);
    expect(sample.csvSha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("at least 300 pages answered and the counts add up", () => {
    const a = aggregatePublic(data);
    expect(a.answered).toBeGreaterThanOrEqual(300);
    expect(a.answered + a.robotsDisallow + a.robotsUnreachable + a.noAnswer).toBe(a.tried);
    for (const c of a.perCheck) expect(c.pass + c.warn + c.fail).toBe(a.answered);
    expect(publicImpact(a, en)).toContain(`On the home pages of ${a.answered} popular public sites`);
  });

  it("README (EN), JUDGES and the About text quote the generated sentence", () => {
    const s = publicImpact(aggregatePublic(data), en);
    for (const f of ["README.md", "docs/JUDGES.md", "docs/SUBMISSION.md"]) expect(read(f), f).toContain(s);
  });

  it("the Potential Impact rows of both READMEs carry the block's numbers", () => {
    const a = aggregatePublic(data);
    const row = (f: string) => read(f).split("\n").find((l) => l.startsWith("| Potential Impact |")) ?? "";
    expect(row("README.md")).toContain(`popular public sites: ${a.failing} of ${a.answered} failed a check`);
    expect(row("README.ms.md")).toContain(`tapak awam popular: ${a.failing} daripada ${a.answered} gagal`);
  });

  it("a changed number in the document is caught", () => {
    const doc = applyPublic(read(DOC), renderPublic(data, sample, en));
    const tampered = doc.replace(/(korpus-awam:start[\s\S]*?\| )(\d+)( \| \d+ \| \d+ \|)/, (_m, a, n, b) => `${a}${Number(n) + 1}${b}`);
    expect(tampered).not.toBe(doc);
    expect(block(tampered)).not.toBe(renderPublic(data, sample, en));
  });
});

describe("robots gate and one run per page (JG9)", () => {
  const page = `<html><head><title>T</title><meta property="og:title" content="T"></head></html>`;
  const site = (robots: string) => {
    const calls: string[] = [];
    const fetcher: e.Fetcher = async ({ url }) => {
      calls.push(url);
      const body = url.endsWith("/robots.txt") ? robots : page;
      const type = url.endsWith("/robots.txt") ? "text/plain" : "text/html";
      return { status: 200, headers: new Headers({ "content-type": type }), body: new Blob([body]).stream() };
    };
    return { calls, base: { fetcher, cfg: e.defaultConfig, resolve: async () => ["93.184.216.34"] } };
  };

  it("a site closing / to every agent is not fetched beyond robots.txt", async () => {
    const { calls, base } = site("User-agent: *\nDisallow: /\n");
    const p = await checkPublic(7, "example.test", e, base);
    expect(p).toMatchObject({ rank: 7, answered: false, skipped: "robots-disallow", verdict: null, results: [] });
    expect(calls).toEqual(["https://example.test/robots.txt"]);
    expect(p.urlSha256).toBe(sha256("https://example.test/"));
  });

  it("a group naming our product token wins over *", async () => {
    const { base } = site("User-agent: *\nDisallow: /\n\nUser-agent: Linkproof\nAllow: /\n");
    expect((await checkPublic(1, "example.test", e, base)).skipped).toBeNull();
  });

  it("an open site gets one engine run and robots.txt is fetched once", async () => {
    const { calls, base } = site("User-agent: *\nDisallow: /private\n");
    const p = await checkPublic(3, "example.test", e, base);
    expect(p.answered).toBe(true);
    expect(calls.filter((u) => u.endsWith("/robots.txt"))).toHaveLength(1);
    expect(calls.filter((u) => u === "https://example.test/")).toHaveLength(1);
    expect(JSON.stringify(p)).not.toContain("example");
  });
});
