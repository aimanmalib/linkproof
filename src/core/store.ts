// KVS layout for one work item (D27). Results sit under their own key per URL so that parallel «check» calls from the panel
// (one URL per call, D13) never overwrite each other's results.
//   item:<issueId>:links      → ItemLinks (URL list + work item settings)
//   item:<issueId>:r:<hash>   → StoredResult (last report of one URL + time)
//   item:<issueId>:fix        → FixRecord (fingerprint → created sub-task key)
import { createHash } from "node:crypto";
import type { Report } from "../../engine";
import type { Kv } from "./ports";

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

const base = (issueId: string) => {
  if (!/^[0-9]{1,20}$/.test(issueId)) throw new Error("bad issue id");
  return `item:${issueId}`;
};
export const urlHash = (url: string) => createHash("sha256").update(url).digest("hex").slice(0, 40);
export const keys = {
  links: (issueId: string) => `${base(issueId)}:links`,
  result: (issueId: string, url: string) => `${base(issueId)}:r:${urlHash(url)}`,
  fix: (issueId: string) => `${base(issueId)}:fix`,
};

export async function loadLinks(kv: Kv, issueId: string): Promise<ItemLinks> {
  const v = await kv.get<ItemLinks>(keys.links(issueId));
  return { ...v, urls: Array.isArray(v?.urls) ? v.urls : [] };
}

export const saveLinks = (kv: Kv, issueId: string, links: ItemLinks) => kv.set(keys.links(issueId), links);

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
