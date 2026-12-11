// UTM hygiene of the campaign link itself: required keys, lower case, misspelled keys (config map, then edit distance),
// empty and repeated keys, and the campaign value against the one set on the work item.
import type { ChecksConfig } from "./config";
import { finding, result, type CheckResult, type Finding } from "./result";

/** Edit distance with adjacent transpositions (optimal string alignment), so `utm_soucre` is one step from `utm_source`. */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
    }
  }
  return d[a.length]![b.length]!;
}

/** The known key a stray key was probably meant to be, or undefined. */
export function suggestKey(key: string, cfg: ChecksConfig): string | undefined {
  const lower = key.toLowerCase();
  const mapped = cfg.utm.misspellings[lower];
  if (mapped) return mapped;
  let best: { key: string; dist: number } | undefined;
  for (const known of cfg.utm.known) {
    const dist = editDistance(lower, known);
    if (dist <= cfg.utm.maxEditDistance.value && (!best || dist < best.dist)) best = { key: known, dist };
  }
  return best?.key;
}

export function checkUtm(url: URL, cfg: ChecksConfig, expectedCampaign?: string): CheckResult {
  const out: Finding[] = [];
  const seen = new Map<string, string[]>();
  for (const [key, value] of url.searchParams) seen.set(key, [...(seen.get(key) ?? []), value]);
  const covered = new Set<string>(); // required keys that are present, even if misspelled or mis-cased
  for (const [key, values] of seen) {
    const lower = key.toLowerCase();
    if (cfg.utm.known.includes(key)) {
      covered.add(key);
    } else if (cfg.utm.known.includes(lower)) {
      covered.add(lower);
      out.push(finding("fail", "utm.uppercase-key", { key, expected: lower }));
    } else {
      const suggestion = suggestKey(key, cfg);
      if (!suggestion) continue; // not a UTM key at all
      covered.add(suggestion);
      // A key that starts with "utm" is certainly a UTM typo; anything else close by is only a likely one.
      out.push(finding(lower.startsWith("utm") ? "fail" : "warn", "utm.misspelled", { key, expected: suggestion }));
    }
    if (values.length > 1) out.push(finding("warn", "utm.duplicate", { key, count: values.length }));
    for (const value of values) {
      if (value.trim() === "") out.push(finding("fail", "utm.empty-value", { key }));
      else if (value !== value.toLowerCase()) out.push(finding("warn", "utm.uppercase-value", { key, value }));
    }
  }
  for (const key of cfg.utm.required) if (!covered.has(key)) out.push(finding("fail", "utm.missing", { key }));
  const expected = expectedCampaign?.trim();
  if (expected) {
    const actual = [...seen].find(([k]) => (cfg.utm.misspellings[k.toLowerCase()] ?? k.toLowerCase()) === "utm_campaign")?.[1][0];
    if (actual === undefined || actual !== expected) {
      out.push(finding("fail", "utm.campaign-mismatch", { expected, actual: actual ?? "" }));
    }
  }
  return result("utm", out);
}
