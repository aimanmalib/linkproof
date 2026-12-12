// Forge wiring: the panel resolver runs THE check function (src/core/check.ts runCheck, spied here); the Forge fetch adapter
// keeps the engine's rules (manual redirects, proxy refusals = network errors). The development webtrigger `selftest` that
// also called runCheck was removed before production (D47).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { campaignUrl } from "./helpers/demo-site";
import { ctx, demoDeps } from "./helpers/fake-forge";
import { headerBag } from "./helpers/fake-web";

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
const { checkLink, addLink } = await import("../src/core/handlers");
const { itemContext, wrap, definitions } = await import("../src/resolver");
const { forgeFetcher, ProxyRefused } = await import("../src/forge/fetcher");

const spy = vi.mocked(runCheck);
beforeEach(() => {
  spy.mockClear();
  web.seen.length = 0;
});

describe("runCheck", () => {
  it("the panel's check goes through the same function", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: campaignUrl("good") });
    await checkLink(d, ctx, { url: campaignUrl("good") });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]![0]).toBe(campaignUrl("good"));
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
