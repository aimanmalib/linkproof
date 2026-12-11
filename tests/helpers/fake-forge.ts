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
}

export function fakeJira(): FakeJira {
  let calls = 0;
  const j: FakeJira = {
    created: [],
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
  };
  return j;
}

export const ctx: ItemContext = { issueId: "10042", issueKey: "LP-1", locale: "en_US" };

export function demoDeps(over: Partial<Deps> = {}): Deps & { kv: ReturnType<typeof memoryKv>; jira: FakeJira } {
  return { kv: memoryKv(), jira: fakeJira(), fetcher: fakeWeb(demoRoutes()), clock: () => Date.parse("2026-12-14T02:00:00Z"), ...over } as never;
}
