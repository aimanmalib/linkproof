// robots.txt per RFC 9309, written for this engine. Groups start at a run of user-agent lines; every group naming the
// crawler's product token is merged, else every `*` group. The rule with the most octets that matches the path wins; on a
// tie, allow wins. `*` matches any run of characters, a trailing `$` anchors the end. /robots.txt itself is always allowed.
export interface RobotsRule {
  allow: boolean;
  path: string;
}
export interface RobotsGroup {
  agents: string[];
  rules: RobotsRule[];
}

/** Product token of a user-agent line value: the leading run of letters, `_` and `-`, lower-cased (RFC 9309 §2.2.1). */
export function productToken(value: string): string {
  const v = value.trim();
  if (v.startsWith("*")) return "*";
  return (v.match(/^[A-Za-z_-]+/)?.[0] ?? "").toLowerCase();
}

export function parseRobots(text: string): RobotsGroup[] {
  const groups: RobotsGroup[] = [];
  let current: RobotsGroup | null = null;
  let lastWasAgent = false;
  for (const rawLine of text.replace(/^﻿/, "").split(/\r\n|\r|\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) groups.push((current = { agents: [], rules: [] }));
      const token = productToken(value);
      if (token) current.agents.push(token);
      lastWasAgent = true;
    } else if (key === "allow" || key === "disallow") {
      lastWasAgent = false;
      if (current && value) current.rules.push({ allow: key === "allow", path: normalisePath(value) });
    }
  }
  return groups;
}

/** Upper-case existing %XX escapes and percent-encode non-ASCII, so rule and URL compare octet for octet. */
export function normalisePath(path: string): string {
  return path
    .replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase())
    .replace(/[^\x00-\x7f]/gu, (ch) => encodeURIComponent(ch));
}

function matches(rule: string, path: string): boolean {
  const anchored = rule.endsWith("$");
  const body = anchored ? rule.slice(0, -1) : rule;
  const re = body.split("*").map((p) => p.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${re}${anchored ? "$" : ""}`).test(path);
}

export interface RobotsVerdict {
  allowed: boolean;
  rule?: RobotsRule;
}

/** Is `path` (path + query of the URL) open to the crawler whose product token is `agent`? */
export function robotsAllows(groups: RobotsGroup[], agent: string, path: string): RobotsVerdict {
  const target = normalisePath(path || "/");
  if (target === "/robots.txt") return { allowed: true };
  const token = productToken(agent);
  let chosen = groups.filter((g) => g.agents.includes(token));
  if (!chosen.length) chosen = groups.filter((g) => g.agents.includes("*"));
  let best: RobotsRule | undefined;
  for (const rule of chosen.flatMap((g) => g.rules)) {
    if (!matches(rule.path, target)) continue;
    if (!best || rule.path.length > best.path.length || (rule.path.length === best.path.length && rule.allow)) best = rule;
  }
  return best ? { allowed: best.allow, rule: best } : { allowed: true };
}
