// «Load sample» and «Remove sample» (L6). Load puts the five demo campaign links (config `sample.urls`) on the work item and,
// when the item has no campaign name yet, the name their UTM tags carry; it records what it added (store.SampleMark).
// Remove takes away exactly that, in one confirmed step: the sample links, their stored results, the fix sub-tasks Linkproof
// created for them (deleted in Jira as the signed-in user) and the campaign name it set. Links the user added stay.
import { appConfig, sample } from "./app-config";
import { fail, view, type Fail, type ItemView } from "./handlers";
import { JiraError, type Deps, type ItemContext } from "./ports";
import { summarize } from "./status";
import { keys, loadFix, loadLinks, loadResults, saveLinks, type ItemLinks } from "./store";

export async function loadSample(d: Deps, ctx: ItemContext): Promise<(ItemView & { added: number }) | Fail> {
  const item = await loadLinks(d.kv, ctx.issueId);
  const fresh = sample.urls.filter((u) => !item.urls.includes(u));
  if (item.urls.length + fresh.length > appConfig.maxLinksPerItem.value) return fail("sample-no-room");
  const mark = item.sample ?? { urls: [] };
  const next: ItemLinks = {
    ...item,
    urls: [...item.urls, ...fresh],
    sample: { ...mark, urls: [...new Set([...mark.urls, ...fresh])] },
  };
  if (!item.campaign) {
    next.campaign = sample.campaign;
    next.sample!.campaign = sample.campaign;
  }
  await saveLinks(d.kv, ctx.issueId, next);
  return { ...(await view(d, ctx, next)), added: fresh.length };
}

export interface SamplePlan {
  /** Sample links still on the list. */
  urls: string[];
  /** How many of them have a stored result. */
  results: number;
  /** Fix sub-tasks Linkproof created for the sample links (fingerprint → key). */
  tasks: Record<string, string>;
  /** Campaign name set by the sample that is still the work item's campaign. */
  campaign?: string;
}

async function plan(d: Deps, ctx: ItemContext): Promise<{ item: ItemLinks; plan: SamplePlan } | Fail> {
  const item = await loadLinks(d.kv, ctx.issueId);
  if (!item.sample) return fail("sample-not-loaded");
  const urls = item.sample.urls.filter((u) => item.urls.includes(u));
  const [results, fix] = await Promise.all([loadResults(d.kv, ctx.issueId, urls), loadFix(d.kv, ctx.issueId)]);
  // A fix fingerprint is `<url>|<check>|<reason>` (fix-tasks.ts); the sample marks only links it added, so a task is a
  // sample task when its link is one of them, also after the link itself was removed by hand.
  const tasks = Object.fromEntries(Object.entries(fix).filter(([fp]) => item.sample!.urls.some((u) => fp.startsWith(`${u}|`))));
  const campaign = item.sample.campaign && item.sample.campaign === item.campaign ? item.campaign : undefined;
  return { item, plan: { urls, results: results.size, tasks, ...(campaign && { campaign }) } };
}

/** What «Remove sample» would take away: shown in the one confirmation before anything is removed. */
export async function previewRemoveSample(d: Deps, ctx: ItemContext) {
  const p = await plan(d, ctx);
  if ("ok" in p) return p;
  const { urls, results, tasks, campaign } = p.plan;
  return { ok: true as const, urls, results, tasks: Object.values(tasks), ...(campaign && { campaign }) };
}

export async function removeSample(d: Deps, ctx: ItemContext, payload: { confirm?: unknown }) {
  if (payload?.confirm !== true) return fail("confirm-required");
  const p = await plan(d, ctx);
  if ("ok" in p) return p;
  const { item, plan: what } = p;

  // Sub-tasks first: if Jira refuses one, nothing else is removed, so «Remove sample» can simply be run again.
  const fix = await loadFix(d.kv, ctx.issueId);
  const deleted: string[] = [];
  const kept: string[] = [];
  for (const [fp, key] of Object.entries(what.tasks)) {
    try {
      await d.jira.deleteIssue(key);
      deleted.push(key);
    } catch (e) {
      // Already gone (deleted by hand) counts as removed.
      if (e instanceof JiraError && e.status === 404) deleted.push(key);
      else {
        kept.push(key);
        continue;
      }
    }
    delete fix[fp];
    await d.kv.set(keys.fix(ctx.issueId), fix);
  }
  if (kept.length) return { ...fail("sample-tasks-kept"), params: { keys: kept.join(", ") }, deleted };

  const next: ItemLinks = { ...item, urls: item.urls.filter((u) => !what.urls.includes(u)) };
  delete next.sample;
  if (what.campaign) delete next.campaign;
  await saveLinks(d.kv, ctx.issueId, next);
  await Promise.all(item.sample!.urls.map((u) => d.kv.delete(keys.result(ctx.issueId, u))));
  const status = summarize(next.urls, await loadResults(d.kv, ctx.issueId, next.urls));
  await d.jira.setProperty(ctx.issueKey, appConfig.statusProperty, { ...status, at: new Date((d.clock ?? Date.now)()).toISOString() }).catch(() => undefined);
  return {
    ...(await view(d, ctx, next)),
    removed: { urls: what.urls.length, results: what.results, tasks: deleted, campaign: what.campaign },
  };
}
