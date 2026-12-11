// Summary page logic (L7): the state filter keeps only matching links and drops emptied work items; work item addresses.
import { describe, expect, it } from "vitest";
import type { SummaryItem } from "../src/core/summary-view";
import { filterItems, itemHref } from "../static/summary/src/model";

const item = (key: string, states: SummaryItem["links"][number]["state"][]): SummaryItem => ({
  key,
  summary: key,
  status: "fail",
  appearance: "removed",
  links: states.map((state, i) => ({ url: `https://example.com/${key}/${i}`, state })),
});
const items = [item("A-1", ["pass", "fail"]), item("A-2", ["unchecked"]), item("A-3", ["fail", "fail"])];

describe("summary filter", () => {
  it("all = everything, untouched", () => {
    expect(filterItems(items, "all")).toBe(items);
  });
  it("a state keeps its links and drops work items left empty", () => {
    const f = filterItems(items, "fail");
    expect(f.map((i) => [i.key, i.links.length])).toEqual([["A-1", 1], ["A-3", 2]]);
    expect(filterItems(items, "warn")).toEqual([]);
    expect(items[0]!.links).toHaveLength(2);
  });
});

describe("work item address", () => {
  it("is on the user's https site, else a path", () => {
    expect(itemHref("MKT-14", "https://example.atlassian.net")).toBe("https://example.atlassian.net/browse/MKT-14");
    expect(itemHref("MKT-14", "https://example.atlassian.net/")).toBe("https://example.atlassian.net/browse/MKT-14");
    expect(itemHref("MKT-14")).toBe("/browse/MKT-14");
    expect(itemHref("MKT-14", "javascript:alert(1)")).toBe("/browse/MKT-14");
    expect(itemHref("A/../B", "https://x.atlassian.net")).toBe("https://x.atlassian.net/browse/A%2F..%2FB");
  });
});
