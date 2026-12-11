// Single checks and the runner, on small pages served by the in-memory web.
import { describe, expect, it } from "vitest";
import { checkUrl } from "../engine/run";
import { fakeWeb, headerBag, html, never, withConfig, type Route } from "./helpers/fake-web";
import { readMeta } from "../engine/html";
import { checkNoindex, checkOgText, checkTwitterCard } from "../engine/page-checks";
import { defaultConfig } from "../engine/config";

const PAGE = "https://shop.example.org/sale?utm_source=a&utm_medium=b&utm_campaign=c";
const IMG = "https://cdn.example.org/card.png";
const png = (w: number, h: number) =>
  new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, w >> 8, w & 255, 0, 0, h >> 8, h & 255]);
const head = (image = IMG) =>
  `<meta property="og:title" content="Sale"><meta property="og:description" content="All kites"><meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="${image}">`;

async function run(routes: Record<string, Route>, url = PAGE, extra = {}) {
  return checkUrl(url, { fetcher: fakeWeb({ [IMG]: { headers: { "content-type": "image/png" }, body: png(1200, 630) }, ...routes }), ...extra });
}
const verdictOf = async (id: string, routes: Record<string, Route>, url = PAGE) => {
  const r = (await run(routes, url)).results.find((x) => x.id === id);
  return r && `${r.verdict}:${r.reason}`;
};
const page = (headStr: string, headers: Record<string, string> = {}): Route => ({ headers: { "content-type": "text/html", ...headers }, body: html(headStr) });

describe("og:image", () => {
  it("passes a 1200 × 630 https PNG", async () => {
    expect(await verdictOf("og-image", { [PAGE]: page(head()) })).toBe("pass:reason.og-image.ok");
  });
  it("fails a relative image and suggests the absolute address", async () => {
    const r = (await run({ [PAGE]: page(head("/card.png")) })).results.find((x) => x.id === "og-image")!;
    expect(r.reason).toBe("reason.og-image.not-absolute");
    expect(r.params?.resolved).toBe("https://shop.example.org/card.png");
  });
  it("fails an http image, a 404 image and a non-image type", async () => {
    expect(await verdictOf("og-image", { [PAGE]: page(head("http://cdn.example.org/a.png")) })).toBe("fail:reason.og-image.not-https");
    expect(await verdictOf("og-image", { [PAGE]: page(head("https://cdn.example.org/gone.png")) })).toBe("fail:reason.og-image.http-error");
    expect(await verdictOf("og-image", { [PAGE]: page(head()), [IMG]: { headers: { "content-type": "text/html" }, body: "<html>" } })).toBe(
      "fail:reason.og-image.wrong-type",
    );
  });
  it("fails a tiny image and warns on one below the large-card size", async () => {
    expect(await verdictOf("og-image", { [PAGE]: page(head()), [IMG]: { headers: { "content-type": "image/png" }, body: png(100, 100) } })).toBe(
      "fail:reason.og-image.too-small",
    );
    expect(await verdictOf("og-image", { [PAGE]: page(head()), [IMG]: { headers: { "content-type": "image/png" }, body: png(600, 315) } })).toBe(
      "warn:reason.og-image.small",
    );
  });
  it("fails an image over the size cap", async () => {
    const huge = new Uint8Array(defaultConfig.image.maxBytes.value + 1);
    huge.set(png(1200, 630));
    expect(await verdictOf("og-image", { [PAGE]: page(head()), [IMG]: { headers: { "content-type": "image/png" }, body: huge } })).toBe(
      "fail:reason.og-image.too-large",
    );
  });
});

describe("text, card and noindex", () => {
  it("og:text: falls back to <title> with a warning, fails with nothing, warns on long text", () => {
    expect(checkOgText(readMeta("<title>Shop</title>"), defaultConfig).reason).toBe("reason.og-text.title-fallback");
    expect(checkOgText(readMeta(""), defaultConfig).verdict).toBe("fail");
    const long = `<meta property="og:title" content="${"x".repeat(91)}"><meta property="og:description" content="d">`;
    expect(checkOgText(readMeta(long), defaultConfig).reason).toBe("reason.og-text.title-long");
  });
  it("twitter:card: missing = warn, unknown value = fail", () => {
    expect(checkTwitterCard(readMeta(""), defaultConfig).verdict).toBe("warn");
    expect(checkTwitterCard(readMeta(`<meta name="twitter:card" content="large">`), defaultConfig).verdict).toBe("fail");
    expect(checkTwitterCard(readMeta(`<meta name="twitter:card" content="summary_large_image">`), defaultConfig).reason).toBe(
      "reason.twitter-card.large-without-image",
    );
  });
  it("noindex: robots meta, crawler-specific meta, `none`, and X-Robots-Tag with an agent prefix", () => {
    const no = (h: string, hdr: Record<string, string> = {}) => checkNoindex(readMeta(h), headerBag(hdr), defaultConfig).verdict;
    expect(no(`<meta name="robots" content="index, nofollow">`)).toBe("pass");
    expect(no(`<meta name="ROBOTS" content="NoIndex">`)).toBe("fail");
    expect(no(`<meta name="googlebot" content="none">`)).toBe("fail");
    expect(no("", { "X-Robots-Tag": "googlebot: noindex, nofollow" })).toBe("fail");
    expect(no("", { "X-Robots-Tag": "max-snippet: 20, unavailable_after: 2030-01-01" })).toBe("pass");
  });
});

describe("robots.txt status rules", () => {
  const robots = (r: Route) => verdictOf("robots-preview", { [PAGE]: page(head()), "https://shop.example.org/robots.txt": r });
  it("404 = no rules = pass; 5xx = full disallow = fail", async () => {
    expect(await robots({ status: 404 })).toBe("pass:reason.robots-preview.missing");
    expect(await robots({ status: 503 })).toBe("fail:reason.robots-preview.server-error");
  });
  it("names the blocked bots and the rule", async () => {
    const r = (await run({ [PAGE]: page(head()), "https://shop.example.org/robots.txt": { body: "User-agent: Slackbot\nDisallow: /sale" } })).results.find(
      (x) => x.id === "robots-preview",
    )!;
    expect(r.params).toMatchObject({ bots: "Slackbot", count: 1, rule: "Disallow: /sale" });
  });
});

describe("runner", () => {
  it("refuses unsafe input with one clear result and never fetches", async () => {
    const seen: unknown[] = [];
    const r = await checkUrl("file:///etc/passwd", { fetcher: fakeWeb({}, seen as never) });
    expect(r.results).toHaveLength(1);
    expect(r.results[0]!.reason).toBe("reason.http-status.scheme-not-allowed");
    expect(seen).toHaveLength(0);
  });
  it("checks the https version of an http link and fails it as insecure (D11)", async () => {
    const r = await run({ [PAGE]: page(head()) }, PAGE.replace("https:", "http:"));
    expect(r.url).toBe(PAGE);
    expect(r.results[0]).toMatchObject({ id: "http-status", verdict: "fail", reason: "reason.http-status.insecure" });
    expect(r.results.find((x) => x.id === "og-image")!.verdict).toBe("pass");
  });
  it("reports a 404 page without the page checks", async () => {
    const r = await run({}, PAGE);
    expect(r.complete).toBe(false);
    expect(r.results.map((x) => x.id)).toEqual(["http-status", "robots-preview", "utm"]);
    expect(r.results[0]!.params).toEqual({ status: 404 });
  });
  it("answers within the deadline even when every server hangs", async () => {
    const cfg = withConfig((c) => (c.fetch.timeoutMs.value = 50));
    const t0 = Date.now();
    const r = await checkUrl(PAGE, { fetcher: () => never(), config: cfg });
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(r.results[0]!.reason).toBe("reason.http-status.timeout");
  });
  it("records the redirect chain and the final URL", async () => {
    const r = await run({ [PAGE]: { status: 301, headers: { location: "/sale/" } }, "https://shop.example.org/sale/": page(head()) });
    expect(r.finalUrl).toBe("https://shop.example.org/sale/");
    expect(r.results[0]!.reason).toBe("reason.http-status.redirected");
  });
  it("flags a link that is not a web page", async () => {
    const r = await run({ [PAGE]: { headers: { "content-type": "application/pdf" }, body: "%PDF" } });
    expect(r.results[0]!.findings.map((f) => f.code)).toContain("http-status.not-html");
  });
});
