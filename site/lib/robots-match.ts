// A small RFC 9309 matcher over the rules in lib/robots-rules.ts: pick the group for the user agent (its own group, else
// `*`), then the LONGEST matching allow/disallow path wins; on a tie, allow wins. Supports `*` and `$` in paths.
// Used by the waiting page (to state honestly whether preview bots may read the sample page) and by tests/robots.test.mjs.
import type { RobotsRule } from "./robots-rules.ts";

const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

function pattern(rule: string): RegExp {
  const anchored = rule.endsWith("$");
  const body = (anchored ? rule.slice(0, -1) : rule).split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${body}${anchored ? "$" : ""}`);
}

export function robotsAllows(rules: RobotsRule[], agent: string, path: string): boolean {
  const token = agent.toLowerCase();
  const own = rules.filter((r) => list(r.userAgent).some((ua) => ua !== "*" && ua.toLowerCase() === token));
  const groups = own.length ? own : rules.filter((r) => list(r.userAgent).includes("*"));
  let best: { length: number; allow: boolean } | null = null;
  for (const group of groups) {
    for (const [allow, paths] of [[true, list(group.allow)], [false, list(group.disallow)]] as const) {
      for (const p of paths) {
        if (!p || !pattern(p).test(path)) continue;
        if (!best || p.length > best.length || (p.length === best.length && allow)) best = { length: p.length, allow };
      }
    }
  }
  return best ? best.allow : true;
}
