// The panel's backend calls, by name. One map for the Forge resolver (src/resolver.ts) and the local preview server
// (scripts/pratonton/server.ts), so the preview runs exactly the handlers Jira runs.
import { createFixTasks, previewFixTasks } from "./fix-tasks";
import { addLink, checkLink, importFromField, load, removeLink, saveSettings } from "./handlers";
import type { Deps, ItemContext } from "./ports";
import { loadSample, previewRemoveSample, removeSample } from "./sample";

export type Handler = (d: Deps, ctx: ItemContext, payload: Record<string, unknown>) => Promise<unknown>;

export const definitions: Record<string, Handler> = {
  load: (d, ctx) => load(d, ctx),
  addLink,
  removeLink,
  saveSettings,
  importFromField: (d, ctx) => importFromField(d, ctx),
  checkLink,
  previewFixTasks: (d, ctx) => previewFixTasks(d, ctx),
  createFixTasks,
  loadSample: (d, ctx) => loadSample(d, ctx),
  previewRemoveSample: (d, ctx) => previewRemoveSample(d, ctx),
  removeSample,
};
