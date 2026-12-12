// The judge guide on the site (site/data/judges.json) is docs/JUDGES.md, regenerated: a stale copy is red (PELAN W2).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { OUT, parse, render } from "../scripts/judges-laman.mjs";

describe("judge guide on the site", () => {
  it("site/data/judges.json equals a fresh render of docs/JUDGES.md (node scripts/judges-laman.mjs)", () => {
    expect(readFileSync(OUT, "utf8") === render()).toBe(true);
  });

  it("keeps the site requirement first, the seven steps and the numbers table", () => {
    const blocks = parse(readFileSync(new URL("../docs/JUDGES.md", import.meta.url), "utf8"));
    expect(JSON.stringify(blocks[0])).toContain("Jira only");
    const lists = blocks.filter((b) => b.t === "ol") as unknown as { items: unknown[] }[];
    expect(lists[0]!.items).toHaveLength(7);
    const table = blocks.find((b) => b.t === "table") as unknown as { rows: unknown[] };
    expect(table.rows).toHaveLength(5);
  });

  it("reads continuation lines into the list item and links into link runs", () => {
    const [list] = parse("1. One **bold**\n   more [x](https://a.test/)\n2. Two\n") as unknown as { items: { t: string; v: string; href?: string }[][] }[];
    expect(list!.items).toHaveLength(2);
    expect(list!.items[0]).toEqual([
      { t: "text", v: "One " },
      { t: "strong", v: "bold" },
      { t: "text", v: " more " },
      { t: "link", v: "x", href: "https://a.test/" },
    ]);
  });
});
