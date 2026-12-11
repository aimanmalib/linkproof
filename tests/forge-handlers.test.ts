// Backend handlers (L4): link list in KVS, settings, links from a Jira field, check + stored result + status property.
import { describe, expect, it } from "vitest";
import { appConfig } from "../src/core/app-config";
import { addLink, checkLink, importFromField, load, removeLink, saveSettings } from "../src/core/handlers";
import { keys, urlHash } from "../src/core/store";
import { campaignUrl } from "./helpers/demo-site";
import { ctx, demoDeps } from "./helpers/fake-forge";
import { never, withConfig } from "./helpers/fake-web";

const good = campaignUrl("good");
const noindex = campaignUrl("noindex");

describe("link list", () => {
  it("adds, lists and removes a link (trimmed), and removes its stored result too", async () => {
    const d = demoDeps();
    const added = await addLink(d, ctx, { url: `  ${good}  ` });
    expect(added).toMatchObject({ ok: true, links: [{ url: good }], status: { status: "unchecked", total: 1 } });
    await checkLink(d, ctx, { url: good });
    expect(d.kv.data.has(keys.result(ctx.issueId, good))).toBe(true);
    const removed = await removeLink(d, ctx, { url: good });
    expect(removed).toMatchObject({ ok: true, links: [], status: { status: "none" } });
    expect(d.kv.data.has(keys.result(ctx.issueId, good))).toBe(false);
  });

  it("refuses empty, duplicate, too long, unknown and unsafe links with a clear error", async () => {
    const d = demoDeps();
    expect(await addLink(d, ctx, {})).toEqual({ ok: false, error: "link-required" });
    await addLink(d, ctx, { url: good });
    expect(await addLink(d, ctx, { url: good })).toEqual({ ok: false, error: "link-duplicate" });
    const long = `https://example.com/${"a".repeat(appConfig.maxUrlChars.value)}`;
    expect(await addLink(d, ctx, { url: long })).toEqual({ ok: false, error: "link-too-long" });
    expect(await addLink(d, ctx, { url: "https://127.0.0.1/x" })).toMatchObject({ ok: false, error: "link-invalid", reason: "reason.http-status.ip-literal" });
    expect(await addLink(d, ctx, { url: "file:///etc/passwd" })).toMatchObject({ ok: false, error: "link-invalid" });
    expect(await addLink(d, ctx, { url: "https://intranet.local/" })).toMatchObject({ ok: false, error: "link-invalid" });
    expect(await removeLink(d, ctx, { url: "https://example.com/" })).toEqual({ ok: false, error: "link-unknown" });
  });

  it("keeps at most app.maxLinksPerItem links", async () => {
    const d = demoDeps();
    for (let i = 0; i < appConfig.maxLinksPerItem.value; i++) expect((await addLink(d, ctx, { url: `https://example.com/${i}` })).ok).toBe(true);
    expect(await addLink(d, ctx, { url: "https://example.com/one-more" })).toEqual({ ok: false, error: "link-limit" });
  });

  it("stores one result key per URL, so links of other work items never mix", async () => {
    expect(keys.result("1", good)).toBe(`item:1:r:${urlHash(good)}`);
    expect(keys.result("1", good)).not.toBe(keys.result("2", good));
    expect(() => keys.links("1 OR 2")).toThrow();
  });
});

describe("check and re-check", () => {
  it("checks one listed link, stores the report with its time, and writes the status property", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: good });
    await addLink(d, ctx, { url: noindex });
    const first = await checkLink(d, ctx, { url: good });
    expect(first).toMatchObject({ ok: true, result: { url: good, checkedAt: "2026-12-14T02:00:00.000Z", report: { verdict: "pass" } } });
    expect(first).toMatchObject({ status: { status: "unchecked", checked: 1, total: 2 }, statusSaved: true });
    const second = await checkLink(d, ctx, { url: noindex });
    expect(second).toMatchObject({ status: { status: "fail", failing: 1, appearance: "removed" } });
    expect(d.jira.properties.get(`LP-1/${appConfig.statusProperty}`)).toMatchObject({ status: "fail", failing: 1, total: 2 });
    const view = await load(d, ctx);
    expect(view.links.map((l) => l.result?.report.verdict)).toEqual(["pass", "fail"]);
  });

  it("re-check replaces the stored result (the page was fixed)", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: noindex });
    expect(await checkLink(d, ctx, { url: noindex })).toMatchObject({ result: { report: { verdict: "fail" } } });
    const site = d.fetcher; // same link, but the page was fixed: the good page now answers for it
    const fixed = { ...d, fetcher: (req: Parameters<typeof site>[0]) => site({ ...req, url: req.url.replace("/demo/noindex", "/demo/good") }) };
    expect(await checkLink(fixed, ctx, { url: noindex })).toMatchObject({ result: { report: { verdict: "pass" } }, status: { status: "pass" } });
  });

  it("uses the work item's campaign for the UTM check", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: good });
    await saveSettings(d, ctx, { campaign: "spring-sale" });
    const r = await checkLink(d, ctx, { url: good });
    const utm = r.ok ? r.result.report.results.find((x) => x.id === "utm") : undefined;
    expect(utm).toMatchObject({ verdict: "fail", reason: "reason.utm.campaign-mismatch" });
  });

  it("answers an unanswered link within the deadline with a clear timeout result", async () => {
    const d = demoDeps({ fetcher: never, clock: Date.now, config: withConfig((c) => (c.fetch.timeoutMs.value = 40)) });
    await addLink(d, ctx, { url: "https://slow.example.com/" });
    const started = Date.now();
    const r = await checkLink(d, ctx, { url: "https://slow.example.com/" });
    expect(Date.now() - started).toBeLessThan(2000);
    expect(r).toMatchObject({ ok: true, result: { report: { verdict: "fail", complete: false } } });
    expect(r.ok && r.result.report.results[0]).toMatchObject({ id: "http-status", reason: "reason.http-status.timeout" });
  });

  it("only checks links that are on the work item's list", async () => {
    const d = demoDeps();
    expect(await checkLink(d, ctx, { url: good })).toEqual({ ok: false, error: "link-unknown" });
  });

  it("still answers when the status property cannot be written (viewer without edit rights)", async () => {
    const d = demoDeps();
    d.jira.propertyStatus = 403;
    await addLink(d, ctx, { url: good });
    expect(await checkLink(d, ctx, { url: good })).toMatchObject({ ok: true, statusSaved: false, status: { status: "pass" } });
  });
});

describe("settings and the URL field", () => {
  it("saves the campaign and field, refusing unknown field ids and over-long campaigns", async () => {
    const d = demoDeps();
    expect(await saveSettings(d, ctx, { campaign: " winter-flight ", urlField: "customfield_10050" })).toMatchObject({
      settings: { campaign: "winter-flight", urlField: "customfield_10050" },
    });
    expect(await saveSettings(d, ctx, { urlField: "summary; DROP" })).toEqual({ ok: false, error: "field-invalid" });
    expect(await saveSettings(d, ctx, { campaign: "x".repeat(appConfig.maxCampaignChars.value + 1) })).toEqual({ ok: false, error: "campaign-too-long" });
  });

  it("imports every safe link from a rich text field once, skipping unsafe ones", async () => {
    const d = demoDeps();
    await addLink(d, ctx, { url: good });
    await saveSettings(d, ctx, { urlField: "description" });
    d.jira.fields.description = {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: `Launch link: ${good}.` }] },
        { type: "paragraph", content: [{ type: "text", text: "landing", marks: [{ type: "link", attrs: { href: noindex } }] }] },
        { type: "paragraph", content: [{ type: "inlineCard", attrs: { url: "https://10.0.0.1/admin" } }] },
      ],
    };
    const r = await importFromField(d, ctx);
    expect(r).toMatchObject({ ok: true, added: 1, skipped: 1 });
    expect(r.ok && r.links.map((l) => l.url)).toEqual([good, noindex]);
  });

  it("asks for the field first, and reports a Jira refusal clearly", async () => {
    const d = demoDeps();
    expect(await importFromField(d, ctx)).toEqual({ ok: false, error: "field-not-set" });
    await saveSettings(d, ctx, { urlField: "customfield_1" });
    d.jira.fieldValue = async () => {
      throw new Error("403");
    };
    expect(await importFromField(d, ctx)).toEqual({ ok: false, error: "jira-failed" });
  });
});
