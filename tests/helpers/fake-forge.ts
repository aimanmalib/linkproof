// In-memory stand-ins for the Forge ports (KVS, Jira) used by the backend handler tests.
import { JiraError, type Deps, type ItemContext, type Jira, type Kv, type NewSubtask } from "../../src/core/ports";
import { demoRoutes } from "./demo-site";
import { fakeWeb } from "./fake-web";

export function memoryKv(): Kv & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  return {
    data,
    async get<T>(key: string) {
      const v = data.get(key);
      return v === undefined ? undefined : (structuredClone(v) as T);
    },
    async set(key: string, value: unknown) {
      data.set(key, structuredClone(value));
    },
    async delete(key: string) {
      data.delete(key);
    },
    // Key order like Forge KVS; the cursor is the last key of the page.
    async list<T>(prefix: string, limit: number, cursor?: string) {
      const all = [...data.keys()].filter((k) => k.startsWith(prefix) && (cursor === undefined || k > cursor)).sort();
      const page = all.slice(0, limit);
      const entries = page.map((key) => ({ key, value: structuredClone(data.get(key)) as T }));
      return { entries, cursor: all.length > limit ? page.at(-1) : undefined };
    },
  };
}

export interface FakeJira extends Jira {
  created: NewSubtask[];
  properties: Map<string, unknown>;
  fields: Record<string, unknown>;
  /** Fail the n-th createSubtask call (1-based) with this status. */
  failCreateAt?: { call: number; status: number };
  parentIsSubtask?: boolean;
  noSubtaskType?: boolean;
  propertyStatus?: number;
  deleted: string[];
  /** Answer deleteIssue for these keys with this status instead of deleting. */
  deleteStatus?: Record<string, number>;
  /** Work items Jira knows (id → key, summary, project); issuesInProject answers from these. */
  issues: Record<string, { key: string; summary: string; projectId: string }>;
  /** Make issuesInProject fail with this status. */
  searchStatus?: number;
  searches: string[][];
  /** Projects Jira knows (key → id); projectRef answers from these. */
  projects: Record<string, string>;
}

export function fakeJira(): FakeJira {
  let calls = 0;
  const j: FakeJira = {
    created: [],
    deleted: [],
    issues: { "10042": { key: "LP-1", summary: "Winter Flight launch", projectId: "10000" } },
    searches: [],
    projects: { LP: "10000" },
    properties: new Map(),
    fields: {},
    async issueInfo() {
      return { projectId: "10000", isSubtask: Boolean(j.parentIsSubtask) };
    },
    async subtaskTypeId() {
      return j.noSubtaskType ? undefined : "10003";
    },
    async createSubtask(task) {
      calls++;
      if (j.failCreateAt?.call === calls) throw new JiraError(j.failCreateAt.status, "createSubtask");
      j.created.push(task);
      return `LP-${100 + j.created.length}`;
    },
    async setProperty(issueKey, property, value) {
      if (j.propertyStatus) throw new JiraError(j.propertyStatus, "setProperty");
      j.properties.set(`${issueKey}/${property}`, value);
    },
    async fieldValue(_issueKey, fieldId) {
      return j.fields[fieldId];
    },
    async deleteIssue(issueKey) {
      const status = j.deleteStatus?.[issueKey];
      if (status) throw new JiraError(status, "deleteIssue");
      j.deleted.push(issueKey);
    },
    async issueRef(issueKey) {
      const found = Object.entries(j.issues).find(([, i]) => i.key === issueKey);
      if (!found) throw new JiraError(404, "issueRef");
      return { id: found[0], key: found[1].key, summary: found[1].summary };
    },
    async projectRef(projectKey) {
      const id = j.projects[projectKey];
      if (!id) throw new JiraError(404, "projectRef");
      return { id, key: projectKey };
    },
    async issuesInProject(projectId, ids) {
      if (j.searchStatus) throw new JiraError(j.searchStatus, "issuesInProject");
      j.searches.push(ids);
      return ids
        .filter((id) => j.issues[id]?.projectId === projectId)
        .map((id) => ({ id, key: j.issues[id]!.key, summary: j.issues[id]!.summary }))
        .sort((a, b) => a.key.localeCompare(b.key, "en", { numeric: true }));
    },
  };
  return j;
}

export const ctx: ItemContext = { issueId: "10042", issueKey: "LP-1", locale: "en_US" };

export function demoDeps(over: Partial<Deps> = {}): Deps & { kv: ReturnType<typeof memoryKv>; jira: FakeJira } {
  return { kv: memoryKv(), jira: fakeJira(), fetcher: fakeWeb(demoRoutes()), clock: () => Date.parse("2026-12-14T02:00:00Z"), ...over } as never;
}
