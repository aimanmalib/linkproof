// Checks that need only the fetched page: share text, twitter:card and noindex (meta tag or X-Robots-Tag header).
import type { ChecksConfig } from "./config";
import { first, type PageMeta } from "./html";
import type { HeaderBag } from "./http";
import { finding, result, type CheckResult, type Finding } from "./result";

export function checkOgText(page: PageMeta, cfg: ChecksConfig): CheckResult {
  const out: Finding[] = [];
  const title = first(page, "og:title");
  const description = first(page, "og:description");
  if (!title && page.title) out.push(finding("warn", "og-text.title-fallback", { title: page.title }));
  else if (!title) out.push(finding("fail", "og-text.title-missing"));
  else if ([...title].length > cfg.text.titleMaxChars.value) {
    out.push(finding("warn", "og-text.title-long", { length: [...title].length, max: cfg.text.titleMaxChars.value }));
  }
  if (!description) out.push(finding("warn", "og-text.description-missing"));
  else if ([...description].length > cfg.text.descriptionMaxChars.value) {
    out.push(finding("warn", "og-text.description-long", { length: [...description].length, max: cfg.text.descriptionMaxChars.value }));
  }
  if (!out.length) out.push(finding("pass", "og-text.ok", { title: title ?? "" }));
  return result("og-text", out);
}

export function checkTwitterCard(page: PageMeta, cfg: ChecksConfig): CheckResult {
  const card = first(page, "twitter:card");
  if (!card) return result("twitter-card", [finding("warn", "twitter-card.missing")]);
  if (!cfg.twitter.cards.includes(card)) return result("twitter-card", [finding("fail", "twitter-card.invalid", { card })]);
  const image = first(page, "twitter:image") ?? first(page, "og:image");
  if (card === "summary_large_image" && !image) {
    return result("twitter-card", [finding("warn", "twitter-card.large-without-image", { card })]);
  }
  return result("twitter-card", [finding("pass", "twitter-card.ok", { card })]);
}

/**
 * Directives that apply to every crawler: a bare directive list, or one prefixed with a user agent ("googlebot: noindex")
 * counts too, since any search crawler skipping the page is a launch problem.
 */
function directives(value: string): string[] {
  return value
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .map((part) => (/^[a-z_-]+\s*:\s*\S/.test(part) && !/^(max-|unavailable_after)/.test(part) ? part.replace(/^[a-z_-]+\s*:\s*/, "") : part));
}

const ROBOTS_META = /^(robots|googlebot|bingbot|[a-z-]*bot)$/;

export function checkNoindex(page: PageMeta, headers: HeaderBag, cfg: ChecksConfig): CheckResult {
  const out: Finding[] = [];
  const bad = (v: string) => directives(v).find((d) => cfg.noindex.directives.includes(d));
  for (const [name, values] of page.meta) {
    if (!ROBOTS_META.test(name)) continue;
    for (const v of values) {
      const hit = bad(v);
      if (hit) out.push(finding("fail", "noindex.meta", { name, directive: hit }));
    }
  }
  const header = headers.get("x-robots-tag");
  const hit = header ? bad(header) : undefined;
  if (hit) out.push(finding("fail", "noindex.header", { directive: hit }));
  return result("noindex", out);
}
