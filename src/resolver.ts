// Custom UI resolver for the work item panel. P0: one "hello" definition that proves the runtime path in `forge logs`.
import ResolverModule from "@forge/resolver";

// @forge/resolver is CommonJS with `exports.default`; under this package's "type": "module" the bundler applies Node
// interop and hands back the whole exports object, so take `.default` when it is there.
const Resolver = ((ResolverModule as unknown as { default?: typeof ResolverModule }).default ?? ResolverModule);

const resolver = new Resolver();

resolver.define("hello", (req) => {
  const issueKey = (req.context as { extension?: { issue?: { key?: string } } }).extension?.issue?.key ?? null;
  console.log(JSON.stringify({ event: "linkproof.hello", issueKey }));
  return { app: "linkproof", issueKey, at: new Date().toISOString() };
});

export const handler = resolver.getDefinitions();
