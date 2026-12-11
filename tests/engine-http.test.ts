import { describe, expect, it } from "vitest";
import { defaultConfig } from "../engine/config";
import { Deadline, fetchChain, readCapped } from "../engine/http";
import { fakeWeb, never, withConfig, type Route } from "./helpers/fake-web";

const go = (routes: Record<string, Route>, start = "https://a.example.org/", cfg = defaultConfig, extra = {}) =>
  fetchChain(start, { fetcher: fakeWeb(routes), cfg, deadline: new Deadline(cfg.fetch.timeoutMs.value), maxBytes: cfg.fetch.maxBodyBytes.value, ...extra });

const redirect = (to: string, status = 301): Route => ({ status, headers: { location: to } });

function ladder(n: number): Record<string, Route> {
  const routes: Record<string, Route> = {};
  for (let i = 0; i < n; i++) routes[`https://a.example.org/${i}`] = redirect(`/${i + 1}`);
  routes[`https://a.example.org/${n}`] = { body: "end" };
  return routes;
}

describe("redirect chain (followed by hand, D12)", () => {
  it("follows relative redirects and records every hop", async () => {
    const r = await go({ "https://a.example.org/": redirect("/x", 302), "https://a.example.org/x": { body: "hi" } });
    expect(r.ok && r.url).toBe("https://a.example.org/x");
    expect(r.chain.map((h) => h.status)).toEqual([302, 200]);
  });

  it("allows exactly the configured number of redirects (5)", async () => {
    const r = await go(ladder(5), "https://a.example.org/0");
    expect(r.ok).toBe(true);
    expect(r.chain).toHaveLength(6);
  });

  it("refuses a chain longer than the limit", async () => {
    const r = await go(ladder(6), "https://a.example.org/0");
    expect(r).toMatchObject({ ok: false, error: "too-many-redirects" });
  });

  it("re-admits every hop: a redirect to an internal host or IP literal is refused", async () => {
    expect(await go({ "https://a.example.org/": redirect("http://localhost/admin") })).toMatchObject({ ok: false, error: "internal-host" });
    expect(await go({ "https://a.example.org/": redirect("https://169.254.169.254/latest") })).toMatchObject({ ok: false, error: "ip-literal" });
  });

  it("refuses an https → http hop (D11)", async () => {
    expect(await go({ "https://a.example.org/": redirect("http://a.example.org/") })).toMatchObject({ ok: false, error: "insecure" });
  });

  it("reports a redirect with no location", async () => {
    expect(await go({ "https://a.example.org/": { status: 302 } })).toMatchObject({ ok: false, error: "redirect-without-location" });
  });

  it("refuses hosts that resolve to a private address", async () => {
    const r = await go({ "https://a.example.org/": { body: "x" } }, undefined, undefined, { resolve: async () => ["10.0.0.7"] });
    expect(r).toMatchObject({ ok: false, error: "private-address" });
  });

  it("sends the configured User-Agent", async () => {
    const seen: { headers: Record<string, string> }[] = [];
    await fetchChain("https://a.example.org/", {
      fetcher: fakeWeb({ "https://a.example.org/": { body: "x" } }, seen as never),
      cfg: defaultConfig,
      deadline: new Deadline(1000),
      maxBytes: 10,
    });
    expect(seen[0]?.headers["user-agent"]).toBe(defaultConfig.fetch.userAgent);
  });
});

describe("body limit and deadline", () => {
  it("stops reading a body larger than the cap", async () => {
    const big = "x".repeat(defaultConfig.fetch.maxBodyBytes.value + 1);
    expect(await go({ "https://a.example.org/": { body: big } })).toMatchObject({ ok: false, error: "body-too-large" });
  });

  it("readCapped stops pulling chunks once over the cap", async () => {
    let pulled = 0;
    async function* endless() {
      for (;;) (pulled++, yield new Uint8Array(1024));
    }
    const r = await readCapped(endless(), 4096);
    expect(r.over).toBe(true);
    expect(r.bytes.length).toBe(4096);
    expect(pulled).toBe(5);
  });

  it("times out a server that never answers", async () => {
    const cfg = withConfig((c) => (c.fetch.timeoutMs.value = 30));
    expect(await go({ "https://a.example.org/": () => never() }, undefined, cfg)).toMatchObject({ ok: false, error: "timeout" });
  });

  it("times out a body that trickles past the deadline", async () => {
    const cfg = withConfig((c) => (c.fetch.timeoutMs.value = 30));
    async function* slow() {
      yield "a";
      await new Promise((r) => setTimeout(r, 200));
      yield "b";
    }
    const r = await go({ "https://a.example.org/": () => ({ status: 200, headers: { get: () => null }, body: slow() }) }, undefined, cfg);
    expect(r).toMatchObject({ ok: false, error: "timeout" });
  });

  it("reports a network failure as such", async () => {
    const r = await go({ "https://a.example.org/": () => Promise.reject(new Error("ECONNRESET")) });
    expect(r).toMatchObject({ ok: false, error: "network" });
  });
});
