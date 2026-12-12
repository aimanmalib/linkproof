// Gate G: scripts/banding-selftest.mjs must say «same numbers» only when the live `linkproof.selftest` lines from `forge logs`
// carry the golden verdict AND every golden per-check result for every sample link.
import { describe, expect, it } from "vitest";
import { compare, goldenReports, selftestEvents } from "../scripts/banding-selftest.mjs";

const goldens = goldenReports();
const line = (url: string, verdict: string, checks: Record<string, string>) =>
  `INFO    2026-12-12T00:22:13.640Z 2f2e1e05 ${JSON.stringify({ event: "linkproof.selftest", url, verdict, complete: true, checks })}`;
const liveFrom = (gs = goldens) =>
  gs.map((g) => line(g.input, g.verdict, Object.fromEntries(g.results.map((r) => [r.id, r.verdict])))).join("\n");

describe("banding-selftest", () => {
  it("covers the five demo pages", () => {
    expect(goldens).toHaveLength(5);
  });

  it("matches when live lines equal the golden reports", () => {
    expect(compare(selftestEvents(`other noise\n${liveFrom()}\n`), goldens)).toEqual([]);
  });

  it("reports a flipped check even when the overall verdict agrees", () => {
    const bad = goldens.find((g) => g.verdict === "fail")!;
    const flipped = bad.results.find((r) => r.verdict === "pass")!;
    const text = liveFrom().replace(line(bad.input, bad.verdict, Object.fromEntries(bad.results.map((r) => [r.id, r.verdict]))),
      line(bad.input, bad.verdict, Object.fromEntries(bad.results.map((r) => [r.id, r.id === flipped.id ? "fail" : r.verdict]))));
    expect(compare(selftestEvents(text), goldens)).toEqual([expect.stringContaining(`/${flipped.id}: fail, expected pass`)]);
  });

  it("reports a missing sample link and a wrong verdict", () => {
    const first = goldens[0]!;
    const rest = goldens.slice(1);
    const second = rest[0]!;
    const wrong = line(second.input, second.verdict === "pass" ? "fail" : "pass",
      Object.fromEntries(second.results.map((r) => [r.id, r.verdict])));
    const diffs = compare(selftestEvents(`${liveFrom(rest)}\n${wrong}`), goldens);
    expect(diffs).toContain(`${new URL(first.input).pathname.split("/").pop()}: no linkproof.selftest line`);
    expect(diffs.some((d) => d.includes(": verdict "))).toBe(true);
  });

  it("uses the latest line for a URL and skips cut lines", () => {
    const g = goldens[0]!;
    const stale = line(g.input, "fail", {});
    const cut = line(g.input, g.verdict, {}).slice(0, 80);
    expect(compare(selftestEvents(`${stale}\n${liveFrom()}\n${cut}`), goldens)).toEqual([]);
  });
});
