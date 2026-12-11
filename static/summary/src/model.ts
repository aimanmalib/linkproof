// Pure logic of the summary page (tested in tests/summary-model.test.ts): the status filter and the work item address.
import type { LinkState, SummaryItem } from "../../../src/core/summary-view";

export type Filter = LinkState | "all";

/** Work items with only the links in the chosen state; a work item left with no link is not shown. */
export function filterItems(items: SummaryItem[], filter: Filter): SummaryItem[] {
  if (filter === "all") return items;
  return items.flatMap((i) => {
    const links = i.links.filter((l) => l.state === filter);
    return links.length ? [{ ...i, links }] : [];
  });
}

/** Address of a work item on the user's Jira site (the context's siteUrl); a path when the context has none. */
export function itemHref(key: string, siteUrl?: string): string {
  const path = `/browse/${encodeURIComponent(key)}`;
  return siteUrl && URL.canParse(siteUrl) && new URL(siteUrl).protocol === "https:" ? new URL(path, siteUrl).href : path;
}
