// Custom UI resolver for the work item panel (L4). Thin wiring only: the work item comes from the Forge context (never the
// payload), the ports are the Forge adapters (src/forge/wrap.ts), and the logic lives in src/core (tested without Forge).
import { definitions, type Handler } from "./core/definitions";
import type { Deps, ItemContext } from "./core/ports";
import { deps, Resolver, wrapWith } from "./forge/wrap";

type Raw = { extension?: { issue?: { id?: unknown; key?: unknown } }; locale?: unknown };

export function itemContext(context: unknown): ItemContext | undefined {
  const c = (context ?? {}) as Raw;
  const id = c.extension?.issue?.id;
  const key = c.extension?.issue?.key;
  if ((typeof id !== "string" && typeof id !== "number") || typeof key !== "string") return undefined;
  return { issueId: String(id), issueKey: key, locale: typeof c.locale === "string" ? c.locale : "en" };
}

export function wrap(name: string, handler: Handler, makeDeps: () => Deps = deps) {
  return wrapWith(itemContext, "no-work-item", name, handler, makeDeps);
}

export { definitions };

const resolver = new Resolver();
for (const [name, handler] of Object.entries(definitions)) resolver.define(name, wrap(name, handler) as never);

export const handler = resolver.getDefinitions();
