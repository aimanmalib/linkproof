// Panel backend: link list, settings, check, status. Each handler takes the context (from Forge, never the payload) and the
// injected ports, and answers `{ ok: true, … }` or `{ ok: false, error }` where `error` is a locale key suffix (`error.<code>`).
import { admitUrl, defaultConfig } from "../../engine";
import { appConfig } from "./app-config";
import { runCheck } from "./check";
import { urlsInField } from "./field";
import type { Deps, ItemContext } from "./ports";
import { APPEARANCE, summarize, type StatusSummary } from "./status";
import { keys, loadFix, loadLinks, loadResults, saveIndex, saveLinks, type ItemLinks, type ItemSettings, type StoredResult } from "./store";

export type Fail = { ok: false; error: string; reason?: string; params?: Record<string, string | number> };
export const fail = (error: string, reason?: string): Fail => (reason ? { ok: false, error, reason } : { ok: false, error });

export interface ItemView {
  ok: true;
  links: { url: string; result?: StoredResult }[];
  settings: ItemSettings;
  status: StatusSummary & { appearance: string };
  fixTasks: number;
  /** «Load sample» links are on this work item (L6), so the panel offers «Remove sample». */
  sample: boolean;
}

export async function view(d: Deps, ctx: ItemContext, links?: ItemLinks): Promise<ItemView> {
  const item = links ?? (await loadLinks(d.kv, ctx.issueId));
  const [results, fix] = await Promise.all([loadResults(d.kv, ctx.issueId, item.urls), loadFix(d.kv, ctx.issueId)]);
  const status = summarize(item.urls, results);
  return {
    ok: true,
    links: item.urls.map((url) => ({ url, result: results.get(url) })),
    settings: { campaign: item.campaign, urlField: item.urlField },
    status: { ...status, appearance: APPEARANCE[status.status] },
    fixTasks: Object.keys(fix).length,
    sample: Boolean(item.sample),
  };
}

export const load = (d: Deps, ctx: ItemContext) => view(d, ctx);

/** Checks a candidate link before it is stored; returns the trimmed URL or the error. */
function admit(d: Deps, raw: unknown): { url: string } | Fail {
  if (typeof raw !== "string" || !raw.trim()) return fail("link-required");
  const url = raw.trim();
  if (url.length > appConfig.maxUrlChars.value) return fail("link-too-long");
  const admitted = admitUrl(url, d.config ?? defaultConfig);
  return admitted.ok ? { url } : fail("link-invalid", `reason.http-status.${admitted.reason}`);
}

export async function addLink(d: Deps, ctx: ItemContext, payload: { url?: unknown }): Promise<ItemView | Fail> {
  const a = admit(d, payload?.url);
  if ("ok" in a) return a;
  const item = await loadLinks(d.kv, ctx.issueId);
  if (item.urls.includes(a.url)) return fail("link-duplicate");
  if (item.urls.length >= appConfig.maxLinksPerItem.value) return fail("link-limit");
  item.urls.push(a.url);
  await saveLinks(d.kv, ctx.issueId, item);
  return view(d, ctx, item);
}

export async function removeLink(d: Deps, ctx: ItemContext, payload: { url?: unknown }): Promise<ItemView | Fail> {
  const item = await loadLinks(d.kv, ctx.issueId);
  const url = typeof payload?.url === "string" ? payload.url.trim() : "";
  if (!item.urls.includes(url)) return fail("link-unknown");
  item.urls = item.urls.filter((u) => u !== url);
  await saveLinks(d.kv, ctx.issueId, item);
  await d.kv.delete(keys.result(ctx.issueId, url));
  return view(d, ctx, item);
}

export async function saveSettings(d: Deps, ctx: ItemContext, payload: { campaign?: unknown; urlField?: unknown }): Promise<ItemView | Fail> {
  const campaign = typeof payload?.campaign === "string" ? payload.campaign.trim() : "";
  const urlField = typeof payload?.urlField === "string" ? payload.urlField.trim() : "";
  if (campaign.length > appConfig.maxCampaignChars.value) return fail("campaign-too-long");
  if (urlField && !new RegExp(appConfig.fieldIdPattern).test(urlField)) return fail("field-invalid");
  const item = await loadLinks(d.kv, ctx.issueId);
  const next: ItemLinks = { urls: item.urls, ...(campaign && { campaign }), ...(urlField && { urlField }), ...(item.sample && { sample: item.sample }) };
  await saveLinks(d.kv, ctx.issueId, next);
  return view(d, ctx, next);
}

/** Adds every link found in the configured field (already-listed links are kept once; the list limit still applies). */
export async function importFromField(d: Deps, ctx: ItemContext): Promise<(ItemView & { added: number; skipped: number }) | Fail> {
  const item = await loadLinks(d.kv, ctx.issueId);
  if (!item.urlField) return fail("field-not-set");
  let value: unknown;
  try {
    value = await d.jira.fieldValue(ctx.issueKey, item.urlField);
  } catch {
    return fail("jira-failed");
  }
  let added = 0;
  let skipped = 0;
  for (const found of urlsInField(value)) {
    const a = admit(d, found);
    if ("ok" in a) {
      skipped++;
      continue;
    }
    if (item.urls.includes(a.url)) continue;
    if (item.urls.length >= appConfig.maxLinksPerItem.value) {
      skipped++;
      continue;
    }
    item.urls.push(a.url);
    added++;
  }
  if (added) await saveLinks(d.kv, ctx.issueId, item);
  return { ...(await view(d, ctx, item)), added, skipped };
}

/** Re-check / check of ONE listed link (D13): runs the shared check, stores the report, refreshes the work item status. */
export async function checkLink(d: Deps, ctx: ItemContext, payload: { url?: unknown }) {
  const item = await loadLinks(d.kv, ctx.issueId);
  const url = typeof payload?.url === "string" ? payload.url.trim() : "";
  if (!item.urls.includes(url)) return fail("link-unknown");
  const clock = d.clock ?? Date.now;
  const report = await runCheck(url, { fetcher: d.fetcher, config: d.config, clock, expectedCampaign: item.campaign });
  const stored: StoredResult = { url, checkedAt: new Date(clock()).toISOString(), report };
  await d.kv.set(keys.result(ctx.issueId, url), stored);
  await saveIndex(d.kv, ctx.issueId, item.urls);
  const status = summarize(item.urls, await loadResults(d.kv, ctx.issueId, item.urls));
  const statusSaved = await d.jira
    .setProperty(ctx.issueKey, appConfig.statusProperty, { ...status, at: stored.checkedAt })
    .then(() => true, () => false);
  return { ok: true as const, result: stored, status: { ...status, appearance: APPEARANCE[status.status] }, statusSaved };
}
