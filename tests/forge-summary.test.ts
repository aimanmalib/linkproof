// Project summary page backend (L7): the per-work-item index follows every links/result write, and the summary lists only
// the work items Jira says are in the project and visible to the user, with one row per link and the filter counts.
import { describe, expect, it } from "vitest";
import { sample, summaryConfig } from "../src/core/app-config";
import { addLink, checkLink, removeLink } from "../src/core/handlers";
import type { ItemContext, ProjectContext } from "../src/core/ports";
import { loadSample, removeSample } from "../src/core/sample";
import { keys, saveLinks, type IndexEntry } from "../src/core/store";
import { LINK_STATES, projectSummary } from "../src/core/summary";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ctx, demoDeps } from "./helpers/fake-forge";
import { t } from "../src/core/text";

const project: ProjectContext = { projectId: "10000", projectKey: "LP", locale: "en" };
const golden = (url: string) => {
  const id = new URL(url).pathname.split("/").pop()!;
  return JSON.parse(readFileSync(path.join(__dirname, "golden", `${id}.json`), "utf8")) as { verdict: string };
};
const item = (issueId: string, issueKey: string): ItemContext => ({ issueId, issueKey, locale: "en" });

describe("summary index", () => {
  it("follows the panel: sample loaded = unchecked lines, checked = the engine's verdicts, removed = gone", async () => {
    const d = demoDeps();
    await loadSample(d, ctx);
    let entry = d.kv.data.get(keys.index(ctx.issueId)) as IndexEntry;
    expect(entry.status).toBe("unchecked");
    expect(entry.links.map((l) => l.url)).toEqual(sample.urls);
    expect(entry.links.every((l) => l.verdict === undefined)).toBe(true);

    for (const url of sample.urls) await checkLink(d, ctx, { url });
    entry = d.kv.data.get(keys.index(ctx.issueId)) as IndexEntry;
    expect(entry.links.map((l) => l.verdict)).toEqual(sample.urls.map((u) => golden(u).verdict));
    expect(entry.status).toBe("fail");
    for (const l of entry.links) {
      expect(l.checkedAt).toBe("2026-12-14T02:00:00.000Z");
      if (l.verdict === "pass") expect(l.reason).toBeUndefined();
      else {
        expect(l.reason).toMatch(/^reason\./);
        // The stored params fill the sentence the summary page shows; no {placeholder} is left.
        expect(t("en", l.reason!, l.params)).not.toMatch(/[{}]/);
        expect(t("en", l.reason!, l.params)).not.toBe(l.reason);
      }
    }
    // No report bodies in the index line: it stays small however many checks ran.
    expect(JSON.stringify(entry)).not.toMatch(/"results"|"chain"|"preview"/);

    await removeSample(d, ctx, { confirm: true });
    expect(d.kv.data.has(keys.index(ctx.issueId))).toBe(false);
  });

  it("drops the line when the last link is removed", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: sample.urls[0]! });
    expect(d.kv.data.has(keys.index(ctx.issueId))).toBe(true);
    await removeLink(d, ctx, { url: sample.urls[0]! });
    expect(d.kv.data.has(keys.index(ctx.issueId))).toBe(false);
  });
});

describe("project summary", () => {
  it("lists the project's visible work items in key order, one row per link, with counts per state", async () => {
    const d = demoDeps();
    d.jira.issues = {
      "10042": { key: "LP-1", summary: "Winter Flight launch", projectId: "10000" },
      "10050": { key: "LP-10", summary: "Spring teaser", projectId: "10000" },
      "10051": { key: "OT-3", summary: "Other project", projectId: "20000" },
      // 10052 is not answered by Jira: deleted, or the user may not see it.
    };
    await loadSample(d, ctx);
    for (const url of sample.urls.slice(0, 2)) await checkLink(d, ctx, { url });
    await addLink(d, item("10050", "LP-10"), { url: sample.urls[0]! });
    await checkLink(d, item("10050", "LP-10"), { url: sample.urls[0]! });
    await addLink(d, item("10051", "OT-3"), { url: sample.urls[1]! });
    await addLink(d, item("10052", "LP-99"), { url: sample.urls[2]! });

    const s = await projectSummary(d, project);
    if (!s.ok) throw new Error("summary failed");
    expect(s.items.map((i) => i.key)).toEqual(["LP-1", "LP-10"]);
    expect(s.items[0]).toMatchObject({ summary: "Winter Flight launch", status: "fail", appearance: "removed" });
    expect(s.items[1]).toMatchObject({ status: "pass", appearance: "success", links: [{ url: sample.urls[0], state: "pass" }] });
    expect(s.items[0]!.links.map((l) => l.state)).toEqual(["pass", "fail", "unchecked", "unchecked", "unchecked"]);
    expect(s.counts).toEqual({ pass: 2, fail: 1, warn: 0, unchecked: 3 });
    expect(LINK_STATES.reduce((n, k) => n + s.counts[k], 0)).toBe(s.items.reduce((n, i) => n + i.links.length, 0));
    expect(s).toMatchObject({ projectKey: "LP", truncated: false });
  });

  it("is empty, not an error, for a project without links", async () => {
    const d = demoDeps();
    expect(await projectSummary(d, project)).toEqual({ ok: true, projectKey: "LP", items: [], counts: { pass: 0, warn: 0, fail: 0, unchecked: 0 }, truncated: false });
    expect(d.jira.searches).toEqual([]);
  });

  it("reads storage page by page and asks Jira in batches of summary.searchBatch", async () => {
    const d = demoDeps();
    const n = summaryConfig.pageSize.value + 5;
    for (let i = 0; i < n; i++) {
      const id = String(20000 + i);
      d.jira.issues[id] = { key: `LP-${100 + i}`, summary: `Item ${i}`, projectId: "10000" };
      await saveLinks(d.kv, id, { urls: [sample.urls[0]!] });
    }
    const s = await projectSummary(d, project);
    if (!s.ok) throw new Error("summary failed");
    expect(s.items).toHaveLength(n);
    expect(Math.max(...d.jira.searches.map((b) => b.length))).toBeLessThanOrEqual(summaryConfig.searchBatch.value);
    expect(d.jira.searches.flat().sort()).toEqual(Object.keys(d.jira.issues).filter((k) => k.startsWith("2")).sort());
  });

  it("says when it lists only the first summary.maxItems work items", async () => {
    const d = demoDeps();
    const max = summaryConfig.maxItems.value;
    for (let i = 0; i <= max; i++) {
      const id = String(30000 + i);
      d.jira.issues[id] = { key: `LP-${1000 + i}`, summary: "x", projectId: "10000" };
      d.kv.data.set(keys.index(id), { status: "unchecked", links: [{ url: sample.urls[0]! }] } satisfies IndexEntry);
    }
    const s = await projectSummary(d, project);
    if (!s.ok) throw new Error("summary failed");
    expect(s.items).toHaveLength(max);
    expect(s.truncated).toBe(true);
  });

  it("skips index lines that are not a work item's, and answers a Jira failure with a clear error", async () => {
    const d = demoDeps();
    d.kv.data.set("idx:not-a-number", { status: "fail", links: [{ url: "x" }] });
    d.kv.data.set(keys.index("10042"), { status: "none", links: [] });
    expect(await projectSummary(d, project)).toMatchObject({ ok: true, items: [] });
    await addLink(d, ctx, { url: sample.urls[0]! });
    d.jira.searchStatus = 403;
    expect(await projectSummary(d, project)).toEqual({ ok: false, error: "jira-failed" });
  });
});
