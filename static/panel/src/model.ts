// Pure panel logic (tested in tests/panel-model.test.ts): result order, link labels, the check queue.
import type { CheckId, CheckResult, Report } from "../../../engine";

/**
 * Result sections in reading order (RT-P11): the share card first (with the tags it is drawn from), then robots.txt and
 * preview bots, then indexing, then status + redirect chain, then UTM. Sections without a result are left out.
 */
export const SECTIONS: { key: string; checks: CheckId[] }[] = [
  { key: "preview", checks: ["og-text", "og-image", "twitter-card"] },
  { key: "robots", checks: ["robots-preview"] },
  { key: "noindex", checks: ["noindex"] },
  { key: "redirects", checks: ["http-status"] },
  { key: "utm", checks: ["utm"] },
];

export function sections(report: Report): { key: string; results: CheckResult[] }[] {
  const byId = new Map(report.results.map((r) => [r.id, r]));
  return SECTIONS.map((s) => ({ key: s.key, results: s.checks.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])) })).filter(
    (s) => s.results.length || s.key === "preview",
  );
}

/** Host + path + query for the link row; the scheme is noise in a list of web links. */
export function linkLabel(url: string): { host: string; rest: string } {
  if (!URL.canParse(url)) return { host: url, rest: "" };
  const u = new URL(url);
  const rest = `${u.pathname === "/" ? "" : u.pathname}${u.search}`;
  return { host: u.host, rest };
}

/** Runs `work` for every item, at most `limit` at a time, in list order. */
export async function runLimited<T>(items: T[], limit: number, work: (item: T) => Promise<void>): Promise<void> {
  const queue = [...items];
  const lane = async () => {
    for (let next = queue.shift(); next !== undefined; next = queue.shift()) await work(next);
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, queue.length)) }, lane));
}
