// Custom UI resolver for the project summary page (L7, `jira:projectPage`). The project comes from the Forge context, never
// the payload; the handler lives in src/core/summary.ts (tested without Forge), the wiring is the panel resolver's.
import { summaryDefinitions } from "./core/definitions";
import type { ProjectContext } from "./core/ports";
import { Resolver, wrapWith } from "./forge/wrap";

type Raw = { extension?: { project?: { id?: unknown; key?: unknown } }; locale?: unknown };

export function projectContext(context: unknown): ProjectContext | undefined {
  const c = (context ?? {}) as Raw;
  const id = c.extension?.project?.id;
  const key = c.extension?.project?.key;
  if ((typeof id !== "string" && typeof id !== "number") || !/^[0-9]{1,20}$/.test(String(id)) || typeof key !== "string") return undefined;
  return { projectId: String(id), projectKey: key, locale: typeof c.locale === "string" ? c.locale : "en" };
}

const resolver = new Resolver();
for (const [name, handler] of Object.entries(summaryDefinitions)) resolver.define(name, wrapWith(projectContext, "no-project", name, handler) as never);

export const handler = resolver.getDefinitions();
