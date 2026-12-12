// Rovo actions (L8): input → structured answer. check-link runs THE link check on one URL and stores nothing; campaign-status
// reads the stored verdicts of a work item or a project after Jira (as the user) confirms it exists and is visible. Both are
// read-only: storage and Jira writes throw in the read-only tests below.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { rovoConfig, sample } from "../src/core/app-config";
import { checkLink } from "../src/core/handlers";
import { createFixTasks } from "../src/core/fix-tasks";
import { JiraError, type Deps } from "../src/core/ports";
import { campaignStatusAction, checkLinkAction, type AgentContext } from "../src/core/rovo";
import { loadSample } from "../src/core/sample";
import { keys, saveLinks } from "../src/core/store";
import { ctx, demoDeps } from "./helpers/fake-forge";

const en: AgentContext = { locale: "en" };
const golden = (url: string) => {
  const id = new URL(url).pathname.split("/").pop()!;
  return JSON.parse(readFileSync(path.join(__dirname, "golden", `${id}.json`), "utf8")) as {
    verdict: string;
    results: { id: string; verdict: string }[];
  };
};
const noPlaceholders = (s: string) => expect(s).not.toMatch(/\{\w+\}|^(reason|fix|check|verdict|status|error)\./);

/** Deps whose storage and Jira writes throw: an action that writes anything fails these tests. */
function readOnly(d: ReturnType<typeof demoDeps>): Deps {
  const no = (what: string) => async () => {
    throw new Error(`write: ${what}`);
  };
  return {
    ...d,
    kv: { ...d.kv, set: no("kv.set"), delete: no("kv.delete") },
    jira: { ...d.jira, createSubtask: no("createSubtask"), setProperty: no("setProperty"), deleteIssue: no("deleteIssue") },
  };
}

async function sampleChecked() {
  const d = demoDeps();
  await loadSample(d, ctx);
  for (const url of sample.urls) await checkLink(d, ctx, { url });
  return d;
}

describe("check-link action", () => {
  it.each(sample.urls.map((u) => [new URL(u).pathname, u]))("%s: the engine's verdicts, as sentences, nothing stored", async (_p, url) => {
    const d = demoDeps();
    const before = d.kv.data.size;
    const out = await checkLinkAction(readOnly(d), en, { url, campaign: sample.campaign });
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const g = golden(url);
    expect(out.verdict).toBe(g.verdict);
    expect(Object.fromEntries(out.checks.map((c) => [c.id, c.verdict]))).toEqual(Object.fromEntries(g.results.map((r) => [r.id, r.verdict])));
    // RT-P11 order: share card first, UTM last.
    expect(out.checks[0]!.id).toBe("og-text");
    expect(out.checks.at(-1)!.id).toBe("utm");
    expect(out.counts.pass + out.counts.warn + out.counts.fail).toBe(out.checks.length);
    for (const c of out.checks) {
      noPlaceholders(c.reason);
      noPlaceholders(c.name);
      if (c.verdict === "pass") expect(c.fix).toBeUndefined();
      else noPlaceholders(c.fix!);
    }
    expect(d.kv.data.size).toBe(before);
  });

  it("names the failing check of the robots demo with its fix", async () => {
    const out = await checkLinkAction(demoDeps(), en, { url: sample.urls[3] });
    if (!out.ok) throw new Error("expected ok");
    const robots = out.checks.find((c) => c.id === "robots-preview")!;
    expect(robots.verdict).toBe("fail");
    expect(robots.reason).toMatch(/^robots\.txt blocks \d+ preview bot/);
    expect(robots.fix).toBeTruthy();
    expect(out.verdictLabel).toBe("Fail");
    expect(out.preview?.host).toBe("linkproof.sasateguh.com");
  });

  it("compares utm_campaign with the campaign named in the question", async () => {
    const good = sample.urls[0]!;
    const same = await checkLinkAction(demoDeps(), en, { url: good, campaign: sample.campaign });
    const other = await checkLinkAction(demoDeps(), en, { url: good, campaign: "spring-sale" });
    if (!same.ok || !other.ok) throw new Error("expected ok");
    expect(same.checks.find((c) => c.id === "utm")!.verdict).toBe("pass");
    expect(other.checks.find((c) => c.id === "utm")!.verdict).not.toBe("pass");
  });

  it("refuses IP literals and internal hosts before any fetch, and asks for a link when there is none", async () => {
    let fetched = 0;
    const d = demoDeps({ fetcher: async () => (fetched++, { status: 200, headers: new Map(), body: new Uint8Array() }) as never });
    for (const url of ["http://127.0.0.1/x", "https://10.0.0.5/", "https://intranet.local/", "file:///etc/passwd"]) {
      const out = await checkLinkAction(d, en, { url });
      if (!out.ok) throw new Error("expected a report");
      expect(out.verdict).toBe("fail");
      expect(out.complete).toBe(false);
    }
    expect(fetched).toBe(0);
    const none = await checkLinkAction(d, en, { url: "  " });
    expect(none).toMatchObject({ ok: false, error: "link-required", message: "Paste a link first." });
    const long = await checkLinkAction(d, en, { url: `https://example.com/${"a".repeat(3000)}` });
    expect(long).toMatchObject({ ok: false, error: "link-too-long" });
  });

  it("answers in Malay when the context locale is Malay", async () => {
    const out = await checkLinkAction(demoDeps(), { locale: "ms_MY" }, { url: sample.urls[2] });
    if (!out.ok) throw new Error("expected ok");
    expect(out.verdictLabel).toBe("Gagal");
  });
});

describe("campaign-status action", () => {
  it("reports one work item from storage, as Jira names it, with reasons and fix task count", async () => {
    const d = await sampleChecked();
    await createFixTasks(d, ctx, { confirm: true });
    const out = await campaignStatusAction(readOnly(d), en, { workItem: "lp-1" });
    if (!out.ok || out.scope !== "work-item") throw new Error("expected a work item answer");
    expect(out.workItem).toBe("LP-1");
    expect(out.summary).toBe("Winter Flight launch");
    expect(out.status).toBe("fail");
    expect(out.statusLabel).toBe("Fix before launch");
    expect(out.campaign).toBe(sample.campaign);
    expect(out.links.map((l) => l.verdict)).toEqual(sample.urls.map((u) => golden(u).verdict));
    expect(out.counts).toMatchObject({ links: 5, checked: 5 });
    expect(out.fixTasks).toBeGreaterThan(0);
    for (const l of out.links) {
      expect(l.checkedAt).toBe("2026-12-14T02:00:00.000Z");
      if (l.verdict === "pass") expect(l.reason).toBeUndefined();
      else noPlaceholders(l.reason!);
    }
  });

  it("uses the work item, then the project, the conversation is on when the question names neither", async () => {
    const d = await sampleChecked();
    const item = await campaignStatusAction(d, { locale: "en", issueKey: "LP-1", projectKey: "LP" }, {});
    expect(item).toMatchObject({ ok: true, scope: "work-item", workItem: "LP-1" });
    const project = await campaignStatusAction(d, { locale: "en", projectKey: "LP" }, {});
    expect(project).toMatchObject({ ok: true, scope: "project", project: "LP" });
    const named = await campaignStatusAction(d, { locale: "en", issueKey: "LP-1" }, { project: "LP" });
    expect(named).toMatchObject({ scope: "project" });
  });

  it("lists a project's work items needing attention first, capped by config, read-only", async () => {
    const d = await sampleChecked();
    // The failing sample work item sorts LAST by key, so only the attention-first order puts it on top.
    d.jira.issues["10042"]!.key = "LP-999";
    const n = rovoConfig.maxItems.value + 2;
    for (let i = 0; i < n; i++) {
      const id = String(20000 + i);
      d.jira.issues[id] = { key: `LP-${100 + i}`, summary: `Item ${i}`, projectId: "10000" };
      await saveLinks(d.kv, id, { urls: [] });
      d.kv.data.set(keys.index(id), { status: "pass", links: [{ url: "https://example.com/", verdict: "pass" }] });
    }
    const out = await campaignStatusAction(readOnly(d), en, { project: "LP" });
    if (!out.ok || out.scope !== "project") throw new Error("expected a project answer");
    expect(out.workItems).toHaveLength(rovoConfig.maxItems.value);
    expect(out.workItems[0]).toMatchObject({ key: "LP-999", status: "fail", statusLabel: "Fix before launch" });
    expect(out.omitted).toBe(n + 1 - rovoConfig.maxItems.value);
    expect(out.truncated).toBe(false);
    expect(out.counts.pass).toBe(n + 1);
  });

  it("answers not found for a work item Jira does not show the user, even when storage holds its links", async () => {
    const d = await sampleChecked();
    delete d.jira.issues["10042"];
    const out = await campaignStatusAction(d, en, { workItem: "LP-1" });
    expect(out).toEqual({ ok: false, error: "rovo-not-found", message: "Linkproof could not find LP-1, or you cannot open it." });
    expect(await campaignStatusAction(d, en, { project: "NOPE" })).toMatchObject({ ok: false, error: "rovo-not-found" });
  });

  it("refuses malformed keys before calling Jira, and asks for a target when there is none", async () => {
    const d = demoDeps();
    let calls = 0;
    d.jira.issueRef = async () => (calls++, { id: "1", key: "X-1", summary: "" });
    for (const workItem of ["LP-1) OR (1=1", "../LP-1", "LP 1"]) {
      expect(await campaignStatusAction(d, en, { workItem })).toMatchObject({ ok: false, error: "rovo-bad-key" });
    }
    expect(await campaignStatusAction(d, en, { project: "lp-1/x" })).toMatchObject({ ok: false, error: "rovo-bad-key" });
    expect(calls).toBe(0);
    expect(await campaignStatusAction(d, en, {})).toMatchObject({ ok: false, error: "rovo-no-target" });
  });

  it("turns a Jira error other than 404 into jira-failed", async () => {
    const d = demoDeps();
    d.jira.issueRef = async () => {
      throw new JiraError(500, "issueRef");
    };
    d.jira.projectRef = async () => {
      throw new JiraError(403, "projectRef");
    };
    expect(await campaignStatusAction(d, en, { workItem: "LP-1" })).toMatchObject({ ok: false, error: "jira-failed" });
    expect(await campaignStatusAction(d, en, { project: "LP" })).toMatchObject({ ok: false, error: "jira-failed" });
  });
});
