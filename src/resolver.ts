// Custom UI resolver for the work item panel (L4). Thin wiring only: the work item comes from the Forge context (never the
// payload), the ports are the Forge adapters, and the logic lives in src/core (tested without Forge).
import { fetch } from "@forge/api";
import { kvs } from "@forge/kvs";
import ResolverModule from "@forge/resolver";
import { definitions, type Handler } from "./core/definitions";
import { fail } from "./core/handlers";
import type { Deps, ItemContext } from "./core/ports";
import { forgeFetcher, type ForgeFetch } from "./forge/fetcher";
import { forgeJira } from "./forge/jira";

// @forge/resolver is CommonJS with `exports.default`; under this package's "type": "module" the bundler applies Node
// interop and hands back the whole exports object, so take `.default` when it is there.
const Resolver = ((ResolverModule as unknown as { default?: typeof ResolverModule }).default ?? ResolverModule);

type Req = { payload?: Record<string, unknown>; context?: unknown };
type Raw = { extension?: { issue?: { id?: unknown; key?: unknown } }; locale?: unknown };

export function itemContext(context: unknown): ItemContext | undefined {
  const c = (context ?? {}) as Raw;
  const id = c.extension?.issue?.id;
  const key = c.extension?.issue?.key;
  if ((typeof id !== "string" && typeof id !== "number") || typeof key !== "string") return undefined;
  return { issueId: String(id), issueKey: key, locale: typeof c.locale === "string" ? c.locale : "en" };
}

const deps = (): Deps => ({ kv: kvs, jira: forgeJira(), fetcher: forgeFetcher(fetch as unknown as ForgeFetch) });

export function wrap(name: string, handler: Handler, makeDeps: () => Deps = deps) {
  return async (req: Req) => {
    const ctx = itemContext(req.context);
    if (!ctx) return fail("no-work-item");
    try {
      return await handler(makeDeps(), ctx, req.payload ?? {});
    } catch (e) {
      console.error(JSON.stringify({ event: "linkproof.error", call: name, error: String(e).slice(0, 200) }));
      return fail("internal");
    }
  };
}

export { definitions };

const resolver = new Resolver();
for (const [name, handler] of Object.entries(definitions)) resolver.define(name, wrap(name, handler) as never);

export const handler = resolver.getDefinitions();
