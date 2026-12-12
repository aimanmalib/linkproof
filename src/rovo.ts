// Forge functions behind the Rovo actions `check-link` and `campaign-status` (L8; manifest `action` + `rovo:agent`). Thin
// wiring only: Rovo passes the action inputs as top-level payload keys plus a `context` (work item or project the conversation
// is on); the logic is src/core/rovo.ts, tested without Forge. One log line per call (action + verdict, no page content).
import { campaignStatusAction, checkLinkAction, type AgentContext } from "./core/rovo";
import type { Deps } from "./core/ports";
import { t } from "./core/text";
import { deps } from "./forge/wrap";

type Payload = Record<string, unknown> & {
  context?: { jira?: { issueKey?: unknown; projectKey?: unknown }; locale?: unknown };
};

export function agentContext(payload: Payload | undefined): AgentContext {
  const jira = payload?.context?.jira ?? {};
  const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);
  const issueKey = str(jira.issueKey);
  const projectKey = str(jira.projectKey);
  const locale = str(payload?.context?.locale) ?? "en";
  return { ...(issueKey && { issueKey }), ...(projectKey && { projectKey }), locale };
}

type Action = (d: Deps, ctx: AgentContext, inputs: Record<string, unknown>) => Promise<{ ok: boolean } & Record<string, unknown>>;

/** One action call: context from the payload's Forge context, any throw logged and answered as a plain error. */
export function action(name: string, run: Action, makeDeps: () => Deps = deps) {
  return async (payload?: Payload) => {
    const ctx = agentContext(payload);
    try {
      const out = await run(makeDeps(), ctx, payload ?? {});
      const verdict = (out.verdict ?? out.status ?? out.error) as string | undefined;
      console.log(JSON.stringify({ event: "linkproof.rovo", action: name, ok: out.ok, ...(verdict && { verdict }) }));
      return out;
    } catch (e) {
      console.error(JSON.stringify({ event: "linkproof.error", call: `rovo.${name}`, error: String(e).slice(0, 200) }));
      return { ok: false, error: "internal", message: t(ctx.locale, "error.internal") };
    }
  };
}

export const checkLink = action("check-link", (d, ctx, inputs) => checkLinkAction(d, ctx, inputs) as never);
export const campaignStatus = action("campaign-status", (d, ctx, inputs) => campaignStatusAction(d, ctx, inputs) as never);
