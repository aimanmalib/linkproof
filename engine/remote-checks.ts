// Checks that fetch a second resource: the og:image (status, type, size, dimensions from its header bytes) and the
// site's robots.txt (RFC 9309 status rules: 4xx = no rules, 5xx = full disallow).
import type { ChecksConfig } from "./config";
import { first, type PageMeta } from "./html";
import { fetchChain, type ChainOptions } from "./http";
import { imageSize } from "./image-size";
import { finding, result, type CheckResult, type Finding } from "./result";
import { parseRobots, robotsAllows } from "./robots";

type Remote = Omit<ChainOptions, "maxBytes" | "accept">;

export async function checkOgImage(page: PageMeta, pageUrl: string, o: Remote): Promise<CheckResult> {
  const cfg = o.cfg;
  const raw = first(page, "og:image") ?? first(page, "og:image:url") ?? first(page, "og:image:secure_url");
  if (!raw) return result("og-image", [finding("fail", "og-image.missing")]);
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    const resolved = URL.canParse(raw, pageUrl) ? new URL(raw, pageUrl).href : raw;
    return result("og-image", [finding("fail", "og-image.not-absolute", { url: raw, resolved })]);
  }
  if (url.protocol !== "https:") return result("og-image", [finding("fail", "og-image.not-https", { url: raw })]);
  const got = await fetchChain(url.href, { ...o, maxBytes: cfg.image.maxBytes.value, accept: "image/*" });
  if (!got.ok) {
    if (got.error === "body-too-large") {
      return result("og-image", [finding("fail", "og-image.too-large", { url: url.href, max: cfg.image.maxBytes.value })]);
    }
    return result("og-image", [finding("fail", "og-image.unreachable", { url: url.href, error: got.error })]);
  }
  if (got.status !== 200) return result("og-image", [finding("fail", "og-image.http-error", { url: url.href, status: got.status })]);
  const type = (got.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
  const info = imageSize(got.body);
  if (!cfg.image.types.includes(type) && !(info && !type)) {
    return result("og-image", [finding("fail", "og-image.wrong-type", { url: url.href, type: type || "none" })]);
  }
  if (!info) return result("og-image", [finding("warn", "og-image.unreadable", { url: url.href, type })]);
  const size = { url: url.href, width: info.width, height: info.height, bytes: got.body.length };
  const out: Finding[] = [];
  if (info.width < cfg.image.minWidth.value || info.height < cfg.image.minHeight.value) {
    out.push(finding("fail", "og-image.too-small", { ...size, minWidth: cfg.image.minWidth.value, minHeight: cfg.image.minHeight.value }));
  } else if (info.width < cfg.image.largeWidth.value || info.height < cfg.image.largeHeight.value) {
    out.push(finding("warn", "og-image.small", { ...size, largeWidth: cfg.image.largeWidth.value, largeHeight: cfg.image.largeHeight.value }));
  } else {
    out.push(finding("pass", "og-image.ok", size));
  }
  return result("og-image", out);
}

export async function checkRobotsPreview(pageUrl: URL, o: Remote): Promise<CheckResult> {
  const cfg: ChecksConfig = o.cfg;
  const robotsUrl = new URL("/robots.txt", pageUrl).href;
  const got = await fetchChain(robotsUrl, { ...o, maxBytes: cfg.robots.maxBytes.value, accept: "text/plain", truncate: true });
  if (!got.ok) return result("robots-preview", [finding("warn", "robots-preview.unreachable", { url: robotsUrl, error: got.error })]);
  if (got.status >= 500) return result("robots-preview", [finding("fail", "robots-preview.server-error", { url: robotsUrl, status: got.status })]);
  if (got.status >= 400) return result("robots-preview", [finding("pass", "robots-preview.missing", { url: robotsUrl, status: got.status })]);
  const groups = parseRobots(new TextDecoder().decode(got.body));
  const path = pageUrl.pathname + pageUrl.search;
  const blocked: string[] = [];
  let rule = "";
  for (const bot of cfg.robots.previewBots) {
    const v = robotsAllows(groups, bot, path);
    if (!v.allowed) (blocked.push(bot), (rule ||= `Disallow: ${v.rule?.path ?? ""}`));
  }
  if (blocked.length) {
    return result("robots-preview", [finding("fail", "robots-preview.blocked", { bots: blocked.join(", "), count: blocked.length, rule, path })]);
  }
  return result("robots-preview", [finding("pass", "robots-preview.ok", { count: cfg.robots.previewBots.length, path })]);
}
