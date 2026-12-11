// «Create fix tasks» (L4): one sub-task per failing check, confirmation first, never a duplicate when repeated.
import { describe, expect, it } from "vitest";
import { appConfig } from "../src/core/app-config";
import { createFixTasks, previewFixTasks } from "../src/core/fix-tasks";
import { addLink, checkLink } from "../src/core/handlers";
import { keys } from "../src/core/store";
import { campaignUrl, DEMO_IDS } from "./helpers/demo-site";
import { ctx, demoDeps } from "./helpers/fake-forge";

async function allDemoLinksChecked() {
  const d = demoDeps();
  for (const id of DEMO_IDS) {
    await addLink(d, ctx, { url: campaignUrl(id) });
    await checkLink(d, ctx, { url: campaignUrl(id) });
  }
  return d;
}

describe("fix tasks", () => {
  it("plans one task per failing check: the four broken demo pages give four tasks, the good page none", async () => {
    const d = await allDemoLinksChecked();
    const plan = await previewFixTasks(d, ctx);
    expect(plan.unchecked).toBe(0);
    expect(plan.tasks.map((t) => [t.url.split("?")[0]!.split("/").pop(), t.check])).toEqual([
      ["no-image", "og-image"],
      ["noindex", "noindex"],
      ["robots-blocked", "robots-preview"],
      ["bad-utm", "utm"],
    ]);
    expect(plan.tasks[1]!.summary).toMatch(/^Fix campaign link: Search indexing: \S/);
  });

  it("creates nothing without confirm: true", async () => {
    const d = await allDemoLinksChecked();
    expect(await createFixTasks(d, ctx, {})).toEqual({ ok: false, error: "confirm-required" });
    expect(await createFixTasks(d, ctx, { confirm: "yes" })).toEqual({ ok: false, error: "confirm-required" });
    expect(d.jira.created).toHaveLength(0);
  });

  it("creates sub-tasks with ready text, then skips them all when clicked again", async () => {
    const d = await allDemoLinksChecked();
    const first = await createFixTasks(d, ctx, { confirm: true });
    expect(first).toEqual({ ok: true, created: ["LP-101", "LP-102", "LP-103", "LP-104"], skipped: [] });
    const task = d.jira.created[1]!;
    expect(task).toMatchObject({ parentKey: "LP-1", projectId: "10000", typeId: "10003", labels: appConfig.fixTaskLabels });
    expect(task.summary.length).toBeLessThanOrEqual(appConfig.maxSummaryChars.value);
    expect(task.description.content![0]!.content![1]).toMatchObject({ text: campaignUrl("noindex"), marks: [{ type: "link", attrs: { href: campaignUrl("noindex") } }] });
    expect(JSON.stringify(task.description)).toContain("How to fix:");
    expect(JSON.stringify(task.description)).not.toMatch(/\{\w+\}/);
    const again = await createFixTasks(d, ctx, { confirm: true });
    expect(again).toEqual({ ok: true, created: [], skipped: ["LP-101", "LP-102", "LP-103", "LP-104"] });
    expect(d.jira.created).toHaveLength(4);
  });

  it("keeps what was created when Jira fails half-way, and creates only the rest on retry", async () => {
    const d = await allDemoLinksChecked();
    d.jira.failCreateAt = { call: 3, status: 500 };
    expect(await createFixTasks(d, ctx, { confirm: true })).toEqual({ ok: false, error: "jira-failed", created: ["LP-101", "LP-102"] });
    expect(Object.values((await d.kv.get<Record<string, string>>(keys.fix(ctx.issueId)))!)).toEqual(["LP-101", "LP-102"]);
    const retry = await createFixTasks(d, ctx, { confirm: true });
    expect(retry).toEqual({ ok: true, created: ["LP-103", "LP-104"], skipped: ["LP-101", "LP-102"] });
  });

  it("writes the task in the user's language (BM)", async () => {
    const d = await allDemoLinksChecked();
    const plan = await previewFixTasks(d, { ...ctx, locale: "ms_MY" });
    expect(plan.tasks[0]!.summary.startsWith("Baiki pautan kempen: ")).toBe(true);
  });

  it("says why when the work item is a sub-task or the project has no sub-task type", async () => {
    const d = await allDemoLinksChecked();
    d.jira.parentIsSubtask = true;
    expect(await createFixTasks(d, ctx, { confirm: true })).toEqual({ ok: false, error: "parent-is-subtask" });
    d.jira.parentIsSubtask = false;
    d.jira.noSubtaskType = true;
    expect(await createFixTasks(d, ctx, { confirm: true })).toEqual({ ok: false, error: "no-subtask-type" });
  });

  it("counts links not checked yet instead of guessing their problems", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: campaignUrl("noindex") });
    expect(await previewFixTasks(d, ctx)).toEqual({ ok: true, tasks: [], unchecked: 1 });
  });
});
