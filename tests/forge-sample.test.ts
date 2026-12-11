// «Load sample» / «Remove sample» (L6): the sample adds the five demo campaign links and removes exactly what it added —
// links, stored results, the fix sub-tasks made for them, and the campaign name it set — never the user's own links.
import { describe, expect, it } from "vitest";
import { appConfig, sample, selftestUrls } from "../src/core/app-config";
import { definitions } from "../src/core/definitions";
import { createFixTasks } from "../src/core/fix-tasks";
import { addLink, checkLink, load, removeLink, saveSettings } from "../src/core/handlers";
import { loadSample, previewRemoveSample, removeSample } from "../src/core/sample";
import { keys } from "../src/core/store";
import { campaignUrl, DEMO_IDS } from "./helpers/demo-site";
import { ctx, demoDeps } from "./helpers/fake-forge";

const own = "https://example.com/spring?utm_source=a&utm_medium=b&utm_campaign=c";

async function loadedAndChecked() {
  const d = demoDeps();
  await loadSample(d, ctx);
  for (const url of sample.urls) await checkLink(d, ctx, { url });
  return d;
}

describe("sample config", () => {
  it("is the five demo campaign links, the same list the selftest checks", () => {
    expect(sample.urls).toEqual(DEMO_IDS.map(campaignUrl));
    expect(selftestUrls).toBe(sample.urls);
    for (const u of sample.urls.filter((u) => !u.includes("bad-utm"))) expect(new URL(u).searchParams.get("utm_campaign")).toBe(sample.campaign);
  });

  it("is reachable from the panel by name", () => {
    expect(Object.keys(definitions)).toEqual(expect.arrayContaining(["loadSample", "previewRemoveSample", "removeSample"]));
  });
});

describe("load sample", () => {
  it("adds the five links and the campaign name in one call, and is safe to repeat", async () => {
    const d = demoDeps();
    const a = await loadSample(d, ctx);
    expect(a).toMatchObject({ ok: true, added: 5, sample: true, settings: { campaign: sample.campaign }, status: { status: "unchecked", total: 5 } });
    expect(a.ok && a.links.map((l) => l.url)).toEqual([...sample.urls]);
    const again = await loadSample(d, ctx);
    expect(again).toMatchObject({ ok: true, added: 0 });
    expect(again.ok && again.links).toHaveLength(5);
  });

  it("keeps the user's links and campaign name", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: own });
    await addLink(d, ctx, { url: sample.urls[0] });
    await saveSettings(d, ctx, { campaign: "spring", urlField: "" });
    const a = await loadSample(d, ctx);
    expect(a).toMatchObject({ ok: true, added: 4, settings: { campaign: "spring" } });
    expect(a.ok && a.links.map((l) => l.url)).toEqual([own, ...sample.urls]);
  });

  it("refuses when the five links do not fit under the link limit, and changes nothing", async () => {
    const d = demoDeps();
    for (let i = 0; i < appConfig.maxLinksPerItem.value - 4; i++) await addLink(d, ctx, { url: `https://example.com/${i}` });
    expect(await loadSample(d, ctx)).toEqual({ ok: false, error: "sample-no-room" });
    expect((await load(d, ctx)).sample).toBe(false);
  });
});

describe("remove sample", () => {
  it("previews exactly what it will remove, and needs confirm: true", async () => {
    const d = await loadedAndChecked();
    await createFixTasks(d, ctx, { confirm: true });
    const created = d.jira.created.length;
    expect(created).toBeGreaterThan(0);
    const p = await previewRemoveSample(d, ctx);
    expect(p).toMatchObject({ ok: true, urls: [...sample.urls], results: 5, campaign: sample.campaign });
    expect(p.ok && p.tasks).toHaveLength(created);
    expect(await removeSample(d, ctx, {})).toEqual({ ok: false, error: "confirm-required" });
    expect(d.jira.deleted).toEqual([]);
  });

  it("removes the links, results, sample sub-tasks and campaign name, and keeps the user's own link", async () => {
    const d = await loadedAndChecked();
    await addLink(d, ctx, { url: own });
    await createFixTasks(d, ctx, { confirm: true });
    const keysMade = d.jira.created.map((_, i) => `LP-${101 + i}`);
    const r = await removeSample(d, ctx, { confirm: true });
    expect(r).toMatchObject({ ok: true, sample: false, settings: {}, links: [{ url: own }], removed: { urls: 5, results: 5, campaign: sample.campaign } });
    expect(r.ok && "removed" in r && r.removed.tasks).toEqual(keysMade);
    expect(r.ok && r.settings).toEqual({});
    expect(d.jira.deleted).toEqual(keysMade);
    for (const u of sample.urls) expect(d.kv.data.has(keys.result(ctx.issueId, u))).toBe(false);
    expect(d.kv.data.get(keys.fix(ctx.issueId))).toEqual({});
    expect(d.jira.properties.get(`LP-1/${appConfig.statusProperty}`)).toMatchObject({ status: "unchecked", total: 1 });
  });

  it("keeps a campaign name the user changed after loading the sample", async () => {
    const d = demoDeps();
    await loadSample(d, ctx);
    await saveSettings(d, ctx, { campaign: "spring", urlField: "" });
    const r = await removeSample(d, ctx, { confirm: true });
    expect(r).toMatchObject({ ok: true, settings: { campaign: "spring" }, removed: { campaign: undefined } });
  });

  it("also deletes sub-tasks of a sample link the user removed by hand", async () => {
    const d = await loadedAndChecked();
    await createFixTasks(d, ctx, { confirm: true });
    await removeLink(d, ctx, { url: campaignUrl("noindex") });
    const r = await removeSample(d, ctx, { confirm: true });
    expect(r).toMatchObject({ ok: true, removed: { urls: 4 } });
    expect(d.jira.deleted).toHaveLength(d.jira.created.length);
  });

  it("when Jira refuses a delete: removes nothing else, names the kept sub-task, and can be run again", async () => {
    const d = await loadedAndChecked();
    await createFixTasks(d, ctx, { confirm: true });
    d.jira.deleteStatus = { "LP-102": 403, "LP-101": 404 };
    const r = await removeSample(d, ctx, { confirm: true });
    expect(r).toMatchObject({ ok: false, error: "sample-tasks-kept", params: { keys: "LP-102" } });
    expect((await load(d, ctx)).links).toHaveLength(5);
    d.jira.deleteStatus = {};
    const again = await removeSample(d, ctx, { confirm: true });
    expect(again).toMatchObject({ ok: true, links: [], removed: { urls: 5 } });
    expect(again.ok && "removed" in again && again.removed.tasks).toContain("LP-102");
    expect(again.ok && "removed" in again && again.removed.tasks).not.toContain("LP-101");
  });

  it("answers sample-not-loaded when there is no sample", async () => {
    const d = demoDeps();
    expect(await previewRemoveSample(d, ctx)).toEqual({ ok: false, error: "sample-not-loaded" });
    expect(await removeSample(d, ctx, { confirm: true })).toEqual({ ok: false, error: "sample-not-loaded" });
  });
});
