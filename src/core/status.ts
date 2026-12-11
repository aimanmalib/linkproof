// Work item status (the lozenge): worst verdict over the item's links. `unchecked` while any link has no result yet,
// `none` without links. The same value is written to the work item property `app.statusProperty` (D28).
import type { StoredResult } from "./store";

export type ItemStatus = "none" | "unchecked" | "pass" | "warn" | "fail";

export interface StatusSummary {
  status: ItemStatus;
  total: number;
  checked: number;
  failing: number;
  warning: number;
  /** Locale key of the lozenge label. */
  label: string;
}

export function summarize(urls: string[], results: Map<string, StoredResult>): StatusSummary {
  let failing = 0;
  let warning = 0;
  let checked = 0;
  for (const u of urls) {
    const r = results.get(u);
    if (!r) continue;
    checked++;
    if (r.report.verdict === "fail") failing++;
    else if (r.report.verdict === "warn") warning++;
  }
  let status: ItemStatus = "none";
  if (urls.length) status = failing ? "fail" : checked < urls.length ? "unchecked" : warning ? "warn" : "pass";
  return { status, total: urls.length, checked, failing, warning, label: `status.${status}` };
}

/** Lozenge appearance (Atlassian lozenge names), for the panel and the property. */
export const APPEARANCE: Record<ItemStatus, string> = {
  none: "default",
  unchecked: "inprogress",
  pass: "success",
  warn: "moved",
  fail: "removed",
};
