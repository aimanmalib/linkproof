// What the project summary page (L7) receives. Types + one constant only (no Node imports), so the browser bundle can share it.
import type { ItemStatus } from "./status";
import type { IndexLink } from "./store";

export type LinkState = "pass" | "warn" | "fail" | "unchecked";
/** Filter order on the page: what needs work first. */
export const LINK_STATES: readonly LinkState[] = ["fail", "warn", "unchecked", "pass"];

export interface SummaryItem {
  key: string;
  summary: string;
  status: ItemStatus;
  appearance: string;
  links: (IndexLink & { state: LinkState })[];
}
export interface SummaryView {
  ok: true;
  projectKey: string;
  items: SummaryItem[];
  /** Links per state, over every listed work item (the filter counts). */
  counts: Record<LinkState, number>;
  /** More work items have links than the page lists (summary.maxItems). */
  truncated: boolean;
}
