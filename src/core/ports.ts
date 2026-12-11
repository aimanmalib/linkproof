// What the backend needs from the outside world. The Forge adapters (src/forge/) implement these; tests pass fakes.
// Nothing in src/core imports Forge, so every handler runs under plain vitest.
import type { ChecksConfig, Fetcher } from "../../engine";

/** Forge KVS subset (`@forge/kvs` default export has the same shape). */
export interface Kv {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
}

/** Atlassian Document Format node, as much as the fix-task text needs. */
export type Adf = { type: string; version?: number; text?: string; content?: Adf[]; marks?: { type: string; attrs?: Record<string, string> }[] };

export interface NewSubtask {
  parentKey: string;
  projectId: string;
  typeId: string;
  summary: string;
  description: Adf;
  labels: string[];
}

/** Jira calls, made as the signed-in user (so Jira's own permissions apply; D27). Non-2xx answers throw JiraError. */
export interface Jira {
  issueInfo(issueKey: string): Promise<{ projectId: string; isSubtask: boolean }>;
  subtaskTypeId(projectId: string): Promise<string | undefined>;
  createSubtask(task: NewSubtask): Promise<string>;
  setProperty(issueKey: string, property: string, value: unknown): Promise<void>;
  fieldValue(issueKey: string, fieldId: string): Promise<unknown>;
  /** Deletes a work item (only sample fix sub-tasks Linkproof created, on «Remove sample»). */
  deleteIssue(issueKey: string): Promise<void>;
}

export class JiraError extends Error {
  constructor(readonly status: number, readonly call: string) {
    super(`jira ${call}: ${status}`);
  }
}

export interface Deps {
  kv: Kv;
  jira: Jira;
  fetcher: Fetcher;
  clock?: () => number;
  /** Engine config override (tests shorten the deadline); defaults to config/checks.json. */
  config?: ChecksConfig;
}

/** Who and where, taken from the Forge invocation context, never from the request payload. */
export interface ItemContext {
  issueId: string;
  issueKey: string;
  locale: string;
}
