// KVS layout for one work item (D27). Results sit under their own key per URL so that parallel «check» calls from the panel
// (one URL per call, D13) never overwrite each other's results.
//   item:<issueId>:links      → ItemLinks (URL list + work item settings)
//   item:<issueId>:r:<hash>   → StoredResult (last report of one URL + time)
//   item:<issueId>:fix        → FixRecord (fingerprint → created sub-task key)
//   idx:<issueId>             → IndexEntry (one line per link: verdict + time), rewritten with every links/result write, so
//                               the project summary page (L7) lists every work item with one prefix query (D39)
import { createHash } from "node:crypto";
import type { Report, Verdict } from "../../engine";
import type { Kv } from "./ports";
import { summarize, type ItemStatus } from "./status";

export interface ItemSettings {
  /** Campaign name of the work item; the link's utm_campaign must equal it. */
  campaign?: string;
  /** Optional Jira field the links are read from (PRD §6 item 1). */
  urlField?: string;
}
/** What «Load sample» added, so «Remove sample» takes away exactly that and nothing the user added (L6). */
export interface SampleMark {
  /** Sample links that were not on the list before. */
  urls: string[];
  /** Campaign name set by the sample (only when the work item had none). */
  campaign?: string;
}
export interface ItemLinks extends ItemSettings {
  urls: string[];
  sample?: SampleMark;
}
export interface StoredResult {
  url: string;
  checkedAt: string;
  report: Report;
}
export type FixRecord = Record<string, string>;
/** One link of a work item as the summary page shows it: no report body, only what the table needs. */
export interface IndexLink {
  url: string;
  verdict?: Verdict;
  checkedAt?: string;
  /** Locale key `reason.<code>` of the deciding check when the link did not pass. */
  reason?: string;
  params?: Record<string, string | number>;
}
export interface IndexEntry {
  status: ItemStatus;
  links: IndexLink[];
}

const base = (issueId: string) => {
  if (!/^[0-9]{1,20}$/.test(issueId)) throw new Error("bad issue id");
  return `item:${issueId}`;
};
export const urlHash = (url: string) => createHash("sha256").update(url).digest("hex").slice(0, 40);
export const keys = {
  links: (issueId: string) => `${base(issueId)}:links`,
  result: (issueId: string, url: string) => `${base(issueId)}:r:${urlHash(url)}`,
  fix: (issueId: string) => `${base(issueId)}:fix`,
  index: (issueId: string) => `idx:${base(issueId).slice("item:".length)}`,
};
export const INDEX_PREFIX = "idx:";

export async function loadLinks(kv: Kv, issueId: string): Promise<ItemLinks> {
  const v = await kv.get<ItemLinks>(keys.links(issueId));
  return { ...v, urls: Array.isArray(v?.urls) ? v.urls : [] };
}

export async function saveLinks(kv: Kv, issueId: string, links: ItemLinks) {
  await kv.set(keys.links(issueId), links);
  await saveIndex(kv, issueId, links.urls);
}

/** Rewrites the work item's index line from the stored results; a work item without links leaves the index. */
export async function saveIndex(kv: Kv, issueId: string, urls: string[]) {
  if (!urls.length) return kv.delete(keys.index(issueId));
  const results = await loadResults(kv, issueId, urls);
  const links = urls.map((url): IndexLink => {
    const r = results.get(url);
    if (!r) return { url };
    const lead = r.report.verdict === "pass" ? undefined : r.report.results.find((c) => c.verdict === r.report.verdict);
    return { url, verdict: r.report.verdict, checkedAt: r.checkedAt, ...(lead && { reason: lead.reason, ...(lead.params && { params: lead.params }) }) };
  });
  const entry: IndexEntry = { status: summarize(urls, results).status, links };
  await kv.set(keys.index(issueId), entry);
}

export async function loadResults(kv: Kv, issueId: string, urls: string[]): Promise<Map<string, StoredResult>> {
  const found = await Promise.all(urls.map((u) => kv.get<StoredResult>(keys.result(issueId, u))));
  const out = new Map<string, StoredResult>();
  urls.forEach((u, i) => {
    const r = found[i];
    if (r && r.url === u) out.set(u, r);
  });
  return out;
}

export async function loadFix(kv: Kv, issueId: string): Promise<FixRecord> {
  return (await kv.get<FixRecord>(keys.fix(issueId))) ?? {};
}
