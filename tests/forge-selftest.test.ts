// Development webtrigger `selftest` (L4) and the Forge wiring: the panel resolver and the selftest run the SAME check function
// (src/core/check.ts runCheck, spied here); the trigger takes no URL from the request; the Forge fetch adapter keeps the
// engine's rules (manual redirects, proxy refusals = network errors).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { campaignUrl, DEMO_IDS, demoRoutes } from "./helpers/demo-site";
import { ctx, demoDeps } from "./helpers/fake-forge";
import { fakeWeb, headerBag } from "./helpers/fake-web";

const web = vi.hoisted(() => ({ seen: [] as string[] }));
vi.mock("../src/core/check", async (orig) => {
  const real = await orig<typeof import("../src/core/check")>();
  return { ...real, runCheck: vi.fn(real.runCheck) };
});
vi.mock("@forge/api", async () => {
  const { demoRoutes: routes } = await import("./helpers/demo-site");
  const { fakeWeb: fw } = await import("./helpers/fake-web");
  const site = fw(routes());
  const fetch = async (url: string, init: { headers: Record<string, string>; signal: AbortSignal; redirect: string }) => {
    web.seen.push(`${init.redirect} ${url}`);
    return site({ url, headers: init.headers, signal: init.signal });
  };
  return { fetch, default: {}, route: () => "" };
});
vi.mock("@forge/kvs", () => ({ kvs: {}, WhereConditions: {} }));

const { runCheck } = await import("../src/core/check");
const { runSelftest } = await import("../src/core/selftest");
const { selftestUrls } = await import("../src/core/app-config");
const { checkLink, addLink } = await import("../src/core/handlers");
const { run } = await import("../src/selftest");
const { itemContext, wrap, definitions } = await import("../src/resolver");
const { forgeFetcher, ProxyRefused } = await import("../src/forge/fetcher");

const spy = vi.mocked(runCheck);
beforeEach(() => {
  spy.mockClear();
  web.seen.length = 0;
});

describe("selftest", () => {
  it("lists exactly the five demo campaign links", () => {
    expect(selftestUrls).toEqual(DEMO_IDS.map(campaignUrl));
  });

  it("checks each demo link with the same runCheck as the panel and logs one line per URL", async () => {
    const lines: string[] = [];
    const out = await runSelftest({ fetcher: fakeWeb(demoRoutes()), log: (l) => lines.push(l) });
    expect(spy.mock.calls.map((c) => c[0])).toEqual([...selftestUrls]);
    expect(out.map((l) => [l.verdict, Object.entries(l.checks).filter(([, v]) => v === "fail").map(([k]) => k)])).toEqual([
      ["pass", []],
      ["fail", ["og-image"]],
      ["fail", ["noindex"]],
      ["fail", ["robots-preview"]],
      ["fail", ["utm"]],
    ]);
    expect(lines.map((l) => JSON.parse(l).event)).toEqual(Array(5).fill("linkproof.selftest"));
    expect(lines.join("\n")).not.toMatch(/<html|Marrowby/i); // ids and verdicts only, no page content
  });

  it("the panel's check goes through the same function", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: campaignUrl("good") });
    await checkLink(d, ctx, { url: campaignUrl("good") });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]![0]).toBe(campaignUrl("good"));
  });

  it("the webtrigger ignores any URL in the request and fetches only the fixed list, redirects by hand", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const res = await run({ body: JSON.stringify({ url: "https://attacker.example/" }), queryParameters: { url: ["https://attacker.example/"] } });
    expect(res.statusCode).toBe(200);
    expect(spy.mock.calls.map((c) => c[0])).toEqual([...selftestUrls]);
    expect(web.seen.some((s) => s.includes("attacker"))).toBe(false);
    expect(web.seen.every((s) => s.startsWith("manual "))).toBe(true);
    expect(JSON.parse(res.body).results).toHaveLength(5);
    expect(log).toHaveBeenCalledTimes(5);
    log.mockRestore();
  });
});

describe("Forge wiring", () => {
  it("takes the work item from the Forge context, not from the payload", async () => {
    expect(itemContext({ extension: { issue: { id: "10042", key: "LP-1" } }, locale: "ms_MY" })).toEqual({ issueId: "10042", issueKey: "LP-1", locale: "ms_MY" });
    expect(itemContext({})).toBeUndefined();
    const seen: unknown[] = [];
    const handler = wrap("t", async (_d, c, p) => (seen.push(c, p), { ok: true }), () => demoDeps());
    expect(await handler({ payload: { issueId: "999" }, context: {} })).toEqual({ ok: false, error: "no-work-item" });
    await handler({ payload: { issueId: "999", url: "x" }, context: { extension: { issue: { id: 10042, key: "LP-1" } } } });
    expect(seen[0]).toMatchObject({ issueId: "10042", issueKey: "LP-1", locale: "en" });
  });

  it("turns an unexpected error into a plain answer", async () => {
    const boom = wrap("t", async () => {
      throw new Error("kvs down");
    }, () => demoDeps());
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await boom({ context: { extension: { issue: { id: "1", key: "LP-1" } } } })).toEqual({ ok: false, error: "internal" });
    err.mockRestore();
  });

  it("defines every backend call the panel needs", () => {
    expect(Object.keys(definitions).sort()).toEqual(
      ["addLink", "checkLink", "createFixTasks", "importFromField", "load", "previewFixTasks", "removeLink", "saveSettings",
        "loadSample", "previewRemoveSample", "removeSample"].sort(),
    );
  });

  it("fetch adapter: manual redirects, the stream passed through, proxy refusal = network error", async () => {
    const calls: { redirect: string }[] = [];
    const ok = forgeFetcher(async (_u, init) => (calls.push(init), { status: 301, headers: headerBag({ location: "/x" }), body: null } as never));
    const res = await ok({ url: "https://a.example/", headers: {}, signal: new AbortController().signal });
    expect([res.status, res.headers.get("location"), calls[0]!.redirect]).toEqual([301, "/x", "manual"]);
    const refused = forgeFetcher(async () => ({ status: 403, headers: headerBag({ "forge-proxy-error": "UNSUPPORTED_URL" }) }));
    await expect(refused({ url: "https://a.example/", headers: {}, signal: new AbortController().signal })).rejects.toBeInstanceOf(ProxyRefused);
  });
});
