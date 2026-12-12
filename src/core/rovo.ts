// Rovo agent actions (L8, PRD §6 item 5). Read-only: neither action writes to storage or to Jira, and the app calls no model;
// Rovo's own agent turns the structured answer into a reply. Work items and projects are looked up in Jira as the user, so an
// answer never covers a work item the user cannot open (inputs come from the conversation and decide nothing on their own).
//   check-link      → runs THE link check (src/core/check.ts) on one URL; nothing is stored.
//   campaign-status → the stored verdicts of one work item, or of every work item with links in one project (L7 index).
import type { Report } from "../../engine";
import { appConfig, rovoConfig } from "./app-config";
import { runCheck } from "./check";
import { fail, type Fail } from "./handlers";
import { JiraError, type Deps } from "./ports";
import { summarize } from "./status";
import { loadFix, loadLinks, loadResults, type IndexLink } from "./store";
import { projectSummary, type SummaryView } from "./summary";
import { pickLocale, t } from "./text";

/** Where the conversation happens, from the Forge action context (Rovo fills it on a work item or project page). */
export interface AgentContext {
  issueKey?: string;
  projectKey?: string;
  locale: string;
}

type ActionFail = Fail & { message: string };
const failWith = (locale: string, code: string, params: Record<string, string | number> = {}): ActionFail => ({
  ...fail(code),
  message: t(locale, `error.${code}`, params),
});

const ISSUE_KEY = /^[A-Z][A-Z0-9_]{0,49}-[0-9]{1,15}$/;
const PROJECT_KEY = /^[A-Z][A-Z0-9_]{0,49}$/;
const keyInput = (v: unknown) => (typeof v === "string" ? v.trim().toUpperCase() : "");

/** One check as the agent reads it: the sentence, not the locale key. */
export interface CheckLine {
  id: string;
  name: string;
  verdict: string;
  reason: string;
  fix?: string;
}

/** Display order of the checks (RT-P11): preview card first, then robots, indexing, redirects, UTM. Same as the panel. */
const ORDER = ["og-text", "og-image", "twitter-card", "robots-preview", "noindex", "http-status", "utm"];

function lines(report: Report, locale: string): CheckLine[] {
  return [...report.results]
    .sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))
    .map((r) => ({
      id: r.id,
      name: t(locale, `check.${r.id}`),
      verdict: r.verdict,
      reason: t(locale, r.reason, r.params),
      ...(r.fix && { fix: t(locale, r.fix, r.params) }),
    }));
}

export interface CheckLinkAnswer {
  ok: true;
  url: string;
  checkedUrl: string;
  finalUrl?: string;
  verdict: string;
  verdictLabel: string;
  /** False when the page could not be read, so only some checks ran. */
  complete: boolean;
  redirects: number;
  preview?: Report["preview"];
  checks: CheckLine[];
  counts: { pass: number; warn: number; fail: number };
}

export async function checkLinkAction(
  d: Pick<Deps, "fetcher" | "config" | "clock">,
  ctx: AgentContext,
  inputs: { url?: unknown; campaign?: unknown },
): Promise<CheckLinkAnswer | ActionFail> {
  const locale = pickLocale(ctx.locale);
  const url = typeof inputs.url === "string" ? inputs.url.trim() : "";
  if (!url) return failWith(locale, "link-required");
  if (url.length > appConfig.maxUrlChars.value) return failWith(locale, "link-too-long");
  const campaign = typeof inputs.campaign === "string" ? inputs.campaign.trim().slice(0, appConfig.maxCampaignChars.value) : "";
  // runCheck applies the engine's guard (http(s) only, no IP literals, no internal hosts) before any fetch.
  const report = await runCheck(url, { fetcher: d.fetcher, config: d.config, clock: d.clock, expectedCampaign: campaign });
  const checks = lines(report, locale);
  const counts = { pass: 0, warn: 0, fail: 0 };
  for (const c of report.results) counts[c.verdict]++;
  return {
    ok: true,
    url: report.input,
    checkedUrl: report.url,
    ...(report.finalUrl && { finalUrl: report.finalUrl }),
    verdict: report.verdict,
    verdictLabel: t(locale, `verdict.${report.verdict}`),
    complete: report.complete,
    redirects: Math.max(0, report.chain.length - 1),
    ...(report.preview && { preview: report.preview }),
    checks,
    counts,
  };
}

export interface LinkLine {
  url: string;
  verdict: string;
  checkedAt?: string;
  reason?: string;
}

export interface ItemStatusAnswer {
  ok: true;
  scope: "work-item";
  workItem: string;
  summary: string;
  status: string;
  statusLabel: string;
  campaign?: string;
  counts: { links: number; checked: number; failing: number; warning: number };
  fixTasks: number;
  links: LinkLine[];
}

export interface ProjectStatusAnswer {
  ok: true;
  scope: "project";
  project: string;
  counts: SummaryView["counts"];
  workItems: { key: string; summary: string; status: string; statusLabel: string; links: LinkLine[] }[];
  /** Work items left out of this answer (the full list is the project's Linkproof page). */
  omitted: number;
  /** The project has more work items with links than the summary reads (config `summary.maxItems`). */
  truncated: boolean;
}

const linkLine = (l: IndexLink, locale: string): LinkLine => ({
  url: l.url,
  verdict: l.verdict ?? "unchecked",
  ...(l.checkedAt && { checkedAt: l.checkedAt }),
  ...(l.reason && { reason: t(locale, l.reason, l.params) }),
});

async function itemStatus(d: Deps, issueKey: string, locale: string): Promise<ItemStatusAnswer | ActionFail> {
  let ref;
  try {
    ref = await d.jira.issueRef(issueKey);
  } catch (e) {
    return e instanceof JiraError && e.status === 404 ? failWith(locale, "rovo-not-found", { key: issueKey }) : failWith(locale, "jira-failed");
  }
  const item = await loadLinks(d.kv, ref.id);
  const [results, fix] = await Promise.all([loadResults(d.kv, ref.id, item.urls), loadFix(d.kv, ref.id)]);
  const s = summarize(item.urls, results);
  const links = item.urls.map((url): LinkLine => {
    const r = results.get(url);
    if (!r) return { url, verdict: "unchecked" };
    const lead = r.report.verdict === "pass" ? undefined : r.report.results.find((c) => c.verdict === r.report.verdict);
    return linkLine({ url, verdict: r.report.verdict, checkedAt: r.checkedAt, ...(lead && { reason: lead.reason, params: lead.params }) }, locale);
  });
  return {
    ok: true,
    scope: "work-item",
    workItem: ref.key,
    summary: ref.summary,
    status: s.status,
    statusLabel: t(locale, s.label),
    ...(item.campaign && { campaign: item.campaign }),
    counts: { links: s.total, checked: s.checked, failing: s.failing, warning: s.warning },
    fixTasks: Object.keys(fix).length,
    links,
  };
}

/** Work items that need attention come first (fail, warn, unchecked, pass), then by key as the summary page lists them. */
const RANK: Record<string, number> = { fail: 0, warn: 1, unchecked: 2, pass: 3, none: 4 };

async function projectStatus(d: Deps, projectKey: string, locale: string): Promise<ProjectStatusAnswer | ActionFail> {
  let project;
  try {
    project = await d.jira.projectRef(projectKey);
  } catch (e) {
    return e instanceof JiraError && e.status === 404 ? failWith(locale, "rovo-not-found", { key: projectKey }) : failWith(locale, "jira-failed");
  }
  const view = await projectSummary(d, { projectId: project.id, projectKey: project.key, locale });
  if (!view.ok) return failWith(locale, view.error);
  const max = rovoConfig.maxItems.value;
  const sorted = [...view.items].sort((a, b) => (RANK[a.status] ?? 9) - (RANK[b.status] ?? 9));
  return {
    ok: true,
    scope: "project",
    project: view.projectKey,
    counts: view.counts,
    workItems: sorted.slice(0, max).map((i) => ({
      key: i.key,
      summary: i.summary,
      status: i.status,
      statusLabel: t(locale, `status.${i.status}`),
      links: i.links.map((l) => linkLine(l, locale)),
    })),
    omitted: Math.max(0, sorted.length - max),
    truncated: view.truncated,
  };
}

/**
 * campaign-status: a work item named in the question, else a project named in the question, else the work item or project the
 * conversation is opened on. Everything is read from storage after Jira (as the user) has confirmed the work item or project.
 */
export async function campaignStatusAction(
  d: Deps,
  ctx: AgentContext,
  inputs: { workItem?: unknown; project?: unknown },
): Promise<ItemStatusAnswer | ProjectStatusAnswer | ActionFail> {
  const locale = pickLocale(ctx.locale);
  const workItem = keyInput(inputs.workItem);
  const project = keyInput(inputs.project);
  if (workItem && !ISSUE_KEY.test(workItem)) return failWith(locale, "rovo-bad-key", { key: workItem });
  if (project && !PROJECT_KEY.test(project)) return failWith(locale, "rovo-bad-key", { key: project });
  if (workItem) return itemStatus(d, workItem, locale);
  if (project) return projectStatus(d, project, locale);
  if (ctx.issueKey && ISSUE_KEY.test(ctx.issueKey)) return itemStatus(d, ctx.issueKey, locale);
  if (ctx.projectKey && PROJECT_KEY.test(ctx.projectKey)) return projectStatus(d, ctx.projectKey, locale);
  return failWith(locale, "rovo-no-target");
}
