// «Create fix tasks»: one sub-task with ready text for every failing check of every listed link. Two steps: planFixTasks shows
// what would be created; createFixTasks needs `confirm: true`. Idempotent: each task is keyed by link + check + reason, the
// created key is stored after EACH creation, and a key already stored is never created again (also after a partial failure).
import { appConfig } from "./app-config";
import { fail, type Fail } from "./handlers";
import type { Adf, Deps, ItemContext } from "./ports";
import { keys, loadFix, loadLinks, loadResults, type FixRecord } from "./store";
import { t } from "./text";

export interface PlannedTask {
  fingerprint: string;
  url: string;
  check: string;
  summary: string;
  description: Adf;
  /** Key of the sub-task created earlier for the same problem. */
  existing?: string;
}

const para = (...content: Adf[]): Adf => ({ type: "paragraph", content });
const text = (s: string, href?: string): Adf => (href ? { type: "text", text: s, marks: [{ type: "link", attrs: { href } }] } : { type: "text", text: s });

function clip(s: string, max: number): string {
  return s.length <= max ? s : `${s.slice(0, max - 1)}…`;
}

export async function planFixTasks(d: Deps, ctx: ItemContext): Promise<{ tasks: PlannedTask[]; unchecked: number; fix: FixRecord }> {
  const item = await loadLinks(d.kv, ctx.issueId);
  const [results, fix] = await Promise.all([loadResults(d.kv, ctx.issueId, item.urls), loadFix(d.kv, ctx.issueId)]);
  const tasks: PlannedTask[] = [];
  let unchecked = 0;
  const L = ctx.locale;
  for (const url of item.urls) {
    const stored = results.get(url);
    if (!stored) {
      unchecked++;
      continue;
    }
    for (const r of stored.report.results) {
      if (r.verdict !== "fail") continue;
      const fingerprint = `${url}|${r.id}|${r.reason}`;
      const params = r.params ?? {};
      const check = t(L, `check.${r.id}`);
      const reason = t(L, r.reason, params);
      const fixText = r.fix ? t(L, r.fix, params) : "";
      const summary = clip(t(L, "task.summary", { check, reason }), appConfig.maxSummaryChars.value);
      const description: Adf = {
        type: "doc",
        version: 1,
        content: [
          para(text(`${t(L, "task.link")} `), text(url, url)),
          para(text(reason)),
          ...(fixText ? [para(text(`${t(L, "task.fix")} ${fixText}`))] : []),
          para(text(t(L, "task.footer"))),
        ],
      };
      tasks.push({ fingerprint, url, check: r.id, summary, description, ...(fix[fingerprint] && { existing: fix[fingerprint] }) });
    }
  }
  return { tasks, unchecked, fix };
}

export async function previewFixTasks(d: Deps, ctx: ItemContext) {
  const { tasks, unchecked } = await planFixTasks(d, ctx);
  return { ok: true as const, tasks: tasks.map(({ description: _d, ...rest }) => rest), unchecked };
}

export async function createFixTasks(d: Deps, ctx: ItemContext, payload: { confirm?: unknown }) {
  if (payload?.confirm !== true) return fail("confirm-required");
  const { tasks, fix } = await planFixTasks(d, ctx);
  const todo = tasks.filter((x) => !x.existing);
  const skipped = tasks.filter((x) => x.existing).map((x) => x.existing!);
  if (!todo.length) return { ok: true as const, created: [] as string[], skipped };
  let created: string[] = [];
  try {
    const info = await d.jira.issueInfo(ctx.issueKey);
    if (info.isSubtask) return fail("parent-is-subtask");
    const typeId = await d.jira.subtaskTypeId(info.projectId);
    if (!typeId) return fail("no-subtask-type");
    for (const task of todo) {
      const key = await d.jira.createSubtask({
        parentKey: ctx.issueKey,
        projectId: info.projectId,
        typeId,
        summary: task.summary,
        description: task.description,
        labels: appConfig.fixTaskLabels,
      });
      fix[task.fingerprint] = key;
      created = [...created, key];
      await d.kv.set(keys.fix(ctx.issueId), fix);
    }
  } catch {
    return { ...fail("jira-failed"), created } as Fail & { created: string[] };
  }
  return { ok: true as const, created, skipped };
}
