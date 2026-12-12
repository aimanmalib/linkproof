// Workflow validator (R2, `jira:workflowValidator`): a site admin adds «Linkproof: no failing campaign links» to the transition
// that launches a campaign (for example «Launched»); Jira then refuses that transition while any of the work item's links has a
// stored `fail` result. It reads the same stored results the panel and the project page show (KVS, not the work item property,
// which is only rewritten on a check and would stay `fail` after a failing link is removed). It runs no check itself: a
// transition must answer fast, and the verdict the team saw in the panel is the one that holds the transition (D57).
import { validatorConfig } from "./app-config";
import type { Kv } from "./ports";
import { summarize } from "./status";
import { loadLinks, loadResults } from "./store";
import { t } from "./text";

export interface ValidatorAnswer {
  result: boolean;
  errorMessage?: string;
}

/** Host + path of a link, so the message names the page without its long UTM query. */
export function shortLink(url: string): string {
  try {
    const u = new URL(url);
    return u.host + (u.pathname === "/" ? "" : u.pathname);
  } catch {
    return url;
  }
}

export async function validateTransition(kv: Kv, issueId: string, locale: string): Promise<ValidatorAnswer> {
  const item = await loadLinks(kv, issueId);
  if (!item.urls.length) return { result: true };
  const results = await loadResults(kv, issueId, item.urls);
  const status = summarize(item.urls, results);
  if (status.status !== "fail") return { result: true };
  const failing = item.urls.filter((u) => results.get(u)?.report.verdict === "fail");
  const max = validatorConfig.maxListedLinks.value;
  const named = failing.slice(0, max).map(shortLink);
  if (failing.length > max) named.push(t(locale, "validator.more", { n: failing.length - max }));
  return {
    result: false,
    errorMessage: t(locale, "validator.blocked", { failing: status.failing, total: status.total, links: named.join(", ") }),
  };
}
