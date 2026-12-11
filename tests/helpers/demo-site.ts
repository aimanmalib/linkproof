// The five /demo/ pages as the site serves them, built from the site's own sources (no copies):
// HTML = site/public/demo/<id>/index.html · image = site/public/demo/assets · robots.txt = site/lib/robots-rules.ts written the
// way Next writes MetadataRoute.Robots · per-path headers = the literal `headers()` entries in site/next.config.ts.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import demoPages from "../../site/data/demo-pages.json";
import kit from "../../site/kit.config.json";
import { robotsRules } from "../../site/lib/robots-rules";
import { decodeEntities } from "../../engine/html";
import type { Route } from "./fake-web";

const site = (p: string) => fileURLToPath(new URL(`../../site/${p}`, import.meta.url));
export const SITE_URL: string = kit.url;
export const DEMO_IDS: string[] = demoPages.pages.map((p) => p.id);

const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

export function robotsTxt(): string {
  const lines: string[] = [];
  for (const rule of robotsRules(demoPages)) {
    for (const ua of list(rule.userAgent)) lines.push(`User-Agent: ${ua}`);
    for (const a of list(rule.allow)) lines.push(`Allow: ${a}`);
    for (const d of list(rule.disallow)) lines.push(`Disallow: ${d}`);
    lines.push("");
  }
  lines.push(`Sitemap: ${SITE_URL}/sitemap.xml`);
  return lines.join("\n");
}

/** Exact-source header rules from next.config.ts (`{ source: "/x", headers: [{ key, value }] }`), parameterised ones skipped. */
export function pathHeaders(): Map<string, Record<string, string>> {
  const text = readFileSync(site("next.config.ts"), "utf8");
  const out = new Map<string, Record<string, string>>();
  for (const m of text.matchAll(/\{\s*source:\s*"([^":*]+)",\s*headers:\s*\[([^\]]*)\]/g)) {
    const headers: Record<string, string> = {};
    for (const h of m[2]!.matchAll(/key:\s*"([^"]+)",\s*value:\s*"([^"]*)"/g)) headers[h[1]!] = h[2]!;
    out.set(m[1]!, headers);
  }
  return out;
}

export const demoHtml = (id: string) => readFileSync(site(`public/demo/${id}/index.html`), "utf8");

/** The campaign link of a demo page = its call-to-action href (what «Load sample» puts on the work item, L6). */
export function campaignUrl(id: string): string {
  const href = demoHtml(id).match(/<a class="cta" href="([^"]+)"/)?.[1];
  if (!href) throw new Error(`no campaign link in demo ${id}`);
  return decodeEntities(href);
}

export function demoRoutes(): Record<string, Route> {
  const extra = pathHeaders();
  const routes: Record<string, Route> = {
    [`${SITE_URL}/robots.txt`]: { headers: { "content-type": "text/plain" }, body: robotsTxt() },
  };
  const image = readFileSync(site(demoPages.image.replace(/^\//, "public/")));
  routes[`${SITE_URL}${demoPages.image}`] = { headers: { "content-type": "image/png" }, body: new Uint8Array(image) };
  for (const id of DEMO_IDS) {
    const path = `${demoPages.base}/${id}`;
    const page = { headers: { "content-type": "text/html; charset=utf-8", ...extra.get(path) }, body: demoHtml(id) };
    routes[`${SITE_URL}${path}`] = page;
    const campaign = campaignUrl(id);
    routes[campaign] = page; // the server ignores the query string
  }
  return routes;
}
