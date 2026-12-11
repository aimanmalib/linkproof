// Result shape shared by every check. A check returns findings; the result takes the worst one as its verdict and reason.
// Reason and fix are locale keys (`reason.<code>`, `fix.<code>` in locales/*.json), so the panel shows them in EN or BM.
import type { Code } from "./codes";

export type Verdict = "pass" | "warn" | "fail";
export type CheckId = "http-status" | "og-text" | "og-image" | "twitter-card" | "noindex" | "robots-preview" | "utm";
export const CHECK_IDS: readonly CheckId[] = ["http-status", "og-text", "og-image", "twitter-card", "noindex", "robots-preview", "utm"];

export type Params = Record<string, string | number>;
export interface Finding {
  verdict: Verdict;
  code: Code;
  params?: Params;
}
export interface CheckResult {
  id: CheckId;
  verdict: Verdict;
  /** Locale key `reason.<code>` of the deciding finding. */
  reason: string;
  /** Locale key `fix.<code>`; absent on a pass. */
  fix?: string;
  params?: Params;
  findings: Finding[];
}

export const RANK: Record<Verdict, number> = { pass: 0, warn: 1, fail: 2 };

export function worst(verdicts: Verdict[]): Verdict {
  return verdicts.reduce<Verdict>((a, b) => (RANK[b] > RANK[a] ? b : a), "pass");
}

export function finding(verdict: Verdict, code: Code, params?: Params): Finding {
  return params ? { verdict, code, params } : { verdict, code };
}

/** Builds the result from findings; the first finding of the worst verdict decides reason, fix and params. */
export function result(id: CheckId, findings: Finding[]): CheckResult {
  const list = findings.length ? findings : [finding("pass", `${id}.ok` as Code)];
  const verdict = worst(list.map((f) => f.verdict));
  const lead = list.find((f) => f.verdict === verdict) ?? list[0]!;
  const out: CheckResult = { id, verdict, reason: `reason.${lead.code}`, findings: list };
  if (verdict !== "pass") out.fix = `fix.${lead.code}`;
  if (lead.params) out.params = lead.params;
  return out;
}
