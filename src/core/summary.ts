// Project summary page (L7): every work item of the project that has campaign links, one row per link with its last verdict.
// Reads the index lines (store.IndexEntry, one per work item, prefix query) and asks Jira, as the signed-in user, which of
// those work items are in this project and visible to them, so the page never shows a work item the user cannot open.
import { summaryConfig } from "./app-config";
import type { Deps, ProjectContext } from "./ports";
import type { LinkState, SummaryItem, SummaryView } from "./summary-view";
import { INDEX_PREFIX, type IndexEntry, type IndexLink } from "./store";
import { fail, type Fail } from "./handlers";
import { APPEARANCE } from "./status";

export { LINK_STATES, type LinkState, type SummaryItem, type SummaryView } from "./summary-view";

const stateOf = (l: IndexLink): LinkState => l.verdict ?? "unchecked";

/** Every index line, page by page, up to `limit` work items (one more tells the page it was cut). */
async function readIndex(d: Deps, limit: number): Promise<Map<string, IndexEntry>> {
  const out = new Map<string, IndexEntry>();
  let cursor: string | undefined;
  do {
    const page = await d.kv.list<IndexEntry>(INDEX_PREFIX, summaryConfig.pageSize.value, cursor);
    for (const { key, value } of page.entries) {
      const id = key.slice(INDEX_PREFIX.length);
      if (/^[0-9]{1,20}$/.test(id) && Array.isArray(value?.links) && value.links.length) out.set(id, value);
    }
    cursor = page.cursor;
  } while (cursor && out.size <= limit);
  return out;
}

export async function projectSummary(d: Deps, ctx: ProjectContext): Promise<SummaryView | Fail> {
  const max = summaryConfig.maxItems.value;
  const index = await readIndex(d, max);
  const ids = [...index.keys()];
  const batch = summaryConfig.searchBatch.value;
  const found = [];
  try {
    for (let i = 0; i < ids.length; i += batch) found.push(...(await d.jira.issuesInProject(ctx.projectId, ids.slice(i, i + batch))));
  } catch {
    return fail("jira-failed");
  }
  const counts: Record<LinkState, number> = { pass: 0, warn: 0, fail: 0, unchecked: 0 };
  const items: SummaryItem[] = found.slice(0, max).map((ref) => {
    const entry = index.get(ref.id)!;
    const links = entry.links.map((l) => ({ ...l, state: stateOf(l) }));
    for (const l of links) counts[l.state]++;
    return { key: ref.key, summary: ref.summary, status: entry.status, appearance: APPEARANCE[entry.status], links };
  });
  return { ok: true, projectKey: ctx.projectKey, items, counts, truncated: found.length > max || index.size > max };
}
