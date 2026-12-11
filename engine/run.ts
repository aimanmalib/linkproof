// One checked URL → one report. The page, its robots.txt and its og:image share ONE deadline (fetch.timeoutMs), so any URL
// is answered within the limit or with a clear error. Checks that need the page are left out when the page could not be
// read (`complete: false`); the http-status result then says why.
import { defaultConfig, type ChecksConfig } from "./config";
import { admitUrl } from "./guard";
import { readMeta } from "./html";
import { Deadline, fetchChain, type Fetcher, type Hop, type Resolver } from "./http";
import { checkNoindex, checkOgText, checkTwitterCard } from "./page-checks";
import { readPreview, type Preview } from "./preview";
import { checkOgImage, checkRobotsPreview } from "./remote-checks";
import { CHECK_IDS, finding, result, worst, type CheckResult, type Finding, type Verdict } from "./result";
import { checkUtm } from "./utm";

export interface CheckOptions {
  fetcher: Fetcher;
  config?: ChecksConfig;
  /** Campaign name set on the work item; the link's utm_campaign must equal it. */
  expectedCampaign?: string;
  resolve?: Resolver;
  clock?: () => number;
}

export interface Report {
  input: string;
  /** The URL actually checked (an `http:` link is checked as `https:`, D11). */
  url: string;
  finalUrl?: string;
  chain: Hop[];
  verdict: Verdict;
  complete: boolean;
  /** What a share card shows (only when the page was read). */
  preview?: Preview;
  results: CheckResult[];
  elapsedMs: number;
}

export async function checkUrl(input: string, o: CheckOptions): Promise<Report> {
  const cfg = o.config ?? defaultConfig;
  const clock = o.clock ?? Date.now;
  const started = clock();
  const done = (r: Omit<Report, "input" | "verdict" | "elapsedMs">): Report => {
    const results = [...r.results].sort((a, b) => CHECK_IDS.indexOf(a.id) - CHECK_IDS.indexOf(b.id));
    return { input, ...r, results, verdict: worst(results.map((x) => x.verdict)), elapsedMs: clock() - started };
  };

  const admitted = admitUrl(input, cfg);
  if (!admitted.ok) {
    return done({ url: input.trim(), chain: [], complete: false, results: [result("http-status", [finding("fail", `http-status.${admitted.reason}`)])] });
  }
  const url = new URL(admitted.url.href);
  const status: Finding[] = [];
  if (url.protocol === "http:") {
    status.push(finding("fail", "http-status.insecure", { url: url.href }));
    url.protocol = "https:";
  }
  const shared = { fetcher: o.fetcher, cfg, deadline: new Deadline(cfg.fetch.timeoutMs.value, clock), resolve: o.resolve };
  const utm = checkUtm(url, cfg, o.expectedCampaign);
  const page = await fetchChain(url.href, { ...shared, maxBytes: cfg.fetch.maxBodyBytes.value });
  const hops = Math.max(0, page.chain.length - 1);

  if (!page.ok) {
    const params = { url: page.url, max: page.error === "body-too-large" ? cfg.fetch.maxBodyBytes.value : cfg.fetch.maxRedirects.value };
    status.push(finding("fail", `http-status.${page.error}`, params));
    const robots = page.error === "timeout" ? [] : [await checkRobotsPreview(url, shared)];
    return done({ url: url.href, chain: page.chain, complete: false, results: [result("http-status", status), utm, ...robots] });
  }
  if (page.status >= 400) {
    status.push(finding("fail", "http-status.http-error", { status: page.status }));
    const robots = await checkRobotsPreview(new URL(page.url), shared);
    return done({ url: url.href, finalUrl: page.url, chain: page.chain, complete: false, results: [result("http-status", status), utm, robots] });
  }
  const type = (page.headers.get("content-type") ?? "").toLowerCase();
  if (type && !/html|xml/.test(type)) status.push(finding("warn", "http-status.not-html", { type: type.split(";")[0]!.trim() }));
  status.push(finding("pass", hops ? "http-status.redirected" : "http-status.ok", { status: page.status, hops }));

  const meta = readMeta(new TextDecoder().decode(page.body));
  const [image, robots] = await Promise.all([checkOgImage(meta, page.url, shared), checkRobotsPreview(new URL(page.url), shared)]);
  return done({
    url: url.href,
    finalUrl: page.url,
    chain: page.chain,
    complete: true,
    preview: readPreview(meta, page.url, cfg),
    results: [
      result("http-status", status),
      checkOgText(meta, cfg),
      image,
      checkTwitterCard(meta, cfg),
      checkNoindex(meta, page.headers, cfg),
      robots,
      utm,
    ],
  });
}
