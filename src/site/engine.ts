// The site's copy of the Linkproof engine (PELAN W2): the SAME engine/ the Jira app runs, bundled by scripts/enjin-laman.mjs into
// site/lib/engine/linkproof-engine.min.js. Only the fetcher differs. A browser may read this site's own pages and nothing else
// (another site's pages are blocked by the browser's cross-origin rules), so the site checks the five /demo/ pages: the public
// demo URL goes through the engine's guard unchanged, and the fetcher reads the same path from the origin serving the page.
import { checkUrl, type FetchResponse, type Fetcher, type Report } from "../../engine";
import { sections } from "../../static/panel/src/model";
import { sample } from "../core/app-config";
import { t } from "../core/text";

export { checkUrl, sections, sample, t as text };
export type { Report };

/** Minimal `fetch` shape (window.fetch, or a test double). */
export type FetchLike = (url: string, init: { headers: Record<string, string>; signal: AbortSignal; redirect: "manual"; cache: "no-store" }) => Promise<Response>;

/** Thrown when a link points anywhere but this site: the browser cannot read it, the Jira app can. */
export class OffSite extends Error {
  constructor(readonly url: string) {
    super(`off-site: ${url}`);
  }
}

// A browser refuses to set user-agent and other forbidden headers; accept is the one the engine relies on.
const KEEP_HEADERS = new Set(["accept"]);

async function* chunks(body: ReadableStream<Uint8Array> | null): AsyncIterable<Uint8Array> {
  if (!body) return;
  const reader = body.getReader();
  try {
    for (let r = await reader.read(); !r.done; r = await reader.read()) yield r.value;
  } finally {
    reader.releaseLock();
  }
}

/** Fetcher that maps `siteUrl` (the public origin) onto `origin` (where this page is served: production, preview or a test). */
export function siteFetcher(siteUrl: string, origin: string, fetchImpl: FetchLike): Fetcher {
  const site = new URL(siteUrl).origin;
  return async (req): Promise<FetchResponse> => {
    const u = new URL(req.url);
    if (u.origin !== site) throw new OffSite(req.url);
    const headers = Object.fromEntries(Object.entries(req.headers).filter(([k]) => KEEP_HEADERS.has(k.toLowerCase())));
    const res = await fetchImpl(`${origin}${u.pathname}${u.search}`, { headers, signal: req.signal, redirect: "manual", cache: "no-store" });
    return { status: res.status, headers: res.headers, body: chunks(res.body) };
  };
}

/** One demo link checked in the browser with the Jira app's rules. */
export function checkOnSite(url: string, siteUrl: string, origin: string, fetchImpl: FetchLike): Promise<Report> {
  return checkUrl(url, { fetcher: siteFetcher(siteUrl, origin, fetchImpl) });
}
