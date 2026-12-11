// Typed calls to the resolver (src/core/definitions.ts). Every answer is `{ ok: true, … }` or `{ ok: false, error, reason? }`;
// a bridge failure (network, rate limit) becomes the `internal` error so the panel always has something to say.
import { invoke } from "@forge/bridge";
import type { Fail, ItemView } from "../../../src/core/handlers";
import type { StoredResult } from "../../../src/core/store";

export type { Fail, ItemView, StoredResult };
export type ItemStatus = ItemView["status"];
export interface CheckAnswer {
  ok: true;
  result: StoredResult;
  status: ItemStatus;
  statusSaved: boolean;
}
export interface PlannedFix {
  fingerprint: string;
  url: string;
  check: string;
  summary: string;
  existing?: string;
}
export interface FixPreview {
  ok: true;
  tasks: PlannedFix[];
  unchecked: number;
}
export interface FixCreated {
  ok: true;
  created: string[];
  skipped: number;
}
export type Imported = ItemView & { added: number; skipped: number };
export type SampleLoaded = ItemView & { added: number };
export interface SamplePlan {
  ok: true;
  urls: string[];
  results: number;
  tasks: string[];
  campaign?: string;
}
export type SampleRemoved = ItemView & { removed: { urls: number; results: number; tasks: string[]; campaign?: string } };

interface Calls {
  load: [Record<string, never>, ItemView];
  addLink: [{ url: string }, ItemView];
  removeLink: [{ url: string }, ItemView];
  saveSettings: [{ campaign: string; urlField: string }, ItemView];
  importFromField: [Record<string, never>, Imported];
  checkLink: [{ url: string }, CheckAnswer];
  previewFixTasks: [Record<string, never>, FixPreview];
  createFixTasks: [{ confirm: true }, FixCreated];
  loadSample: [Record<string, never>, SampleLoaded];
  previewRemoveSample: [Record<string, never>, SamplePlan];
  removeSample: [{ confirm: true }, SampleRemoved];
}

export async function call<K extends keyof Calls>(name: K, payload: Calls[K][0]): Promise<Calls[K][1] | Fail> {
  try {
    const answer = (await invoke(name, payload as Record<string, unknown>)) as Calls[K][1] | Fail | undefined;
    return answer && typeof answer === "object" && "ok" in answer ? answer : { ok: false, error: "internal" };
  } catch {
    return { ok: false, error: "internal" };
  }
}

export const isFail = (a: { ok: boolean }): a is Fail => a.ok === false;
