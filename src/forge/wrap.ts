// Shared wiring for every Custom UI resolver (work item panel, project summary page): Forge ports, and one call wrapper that
// takes the context from Forge (never the payload), runs the core handler and turns any throw into a logged `internal` error.
import { fetch } from "@forge/api";
import ResolverModule from "@forge/resolver";
import { fail } from "../core/handlers";
import type { Deps } from "../core/ports";
import { forgeFetcher, type ForgeFetch } from "./fetcher";
import { forgeJira } from "./jira";
import { forgeKv } from "./kv";

// @forge/resolver is CommonJS with `exports.default`; under this package's "type": "module" the bundler applies Node
// interop and hands back the whole exports object, so take `.default` when it is there.
export const Resolver = ((ResolverModule as unknown as { default?: typeof ResolverModule }).default ?? ResolverModule);

type Req = { payload?: Record<string, unknown>; context?: unknown };

export const deps = (): Deps => ({ kv: forgeKv, jira: forgeJira(), fetcher: forgeFetcher(fetch as unknown as ForgeFetch) });

/** One resolver call: context from Forge (missing = the `missing` error), the handler, any throw logged and answered `internal`. */
export function wrapWith<C>(
  ctxOf: (context: unknown) => C | undefined,
  missing: string,
  name: string,
  handler: (d: Deps, ctx: C, payload: Record<string, unknown>) => Promise<unknown>,
  makeDeps: () => Deps = deps,
) {
  return async (req: Req) => {
    const ctx = ctxOf(req.context);
    if (!ctx) return fail(missing);
    try {
      return await handler(makeDeps(), ctx, req.payload ?? {});
    } catch (e) {
      console.error(JSON.stringify({ event: "linkproof.error", call: name, error: String(e).slice(0, 200) }));
      return fail("internal");
    }
  };
}
