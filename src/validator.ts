// Forge function behind the `jira:workflowValidator` module (R2). Jira passes the work item and the transition; the answer is
// `{ result, errorMessage }`. Thin wiring only: the rule is src/core/validator.ts, tested without Forge. One log line per call
// (work item id + result). If the stored results cannot be read, the answer follows `validator.onError` in config/checks.json:
// `allow` (default) so an app outage never locks a team's workflow; `block` for teams that want the stricter rule (D57).
import { validatorConfig } from "./core/app-config";
import type { Kv } from "./core/ports";
import { t } from "./core/text";
import { validateTransition, type ValidatorAnswer } from "./core/validator";
import { forgeKv } from "./forge/kv";

export type ValidatorPayload = {
  issue?: { id?: unknown; key?: unknown };
  transition?: { from?: { id?: unknown }; to?: { id?: unknown } };
  context?: { locale?: unknown };
};

export function validatorWith(kv: () => Kv) {
  return async (payload?: ValidatorPayload): Promise<ValidatorAnswer> => {
    const id = payload?.issue?.id;
    const issueId = typeof id === "string" || typeof id === "number" ? String(id) : "";
    const locale = typeof payload?.context?.locale === "string" ? payload.context.locale : "en";
    try {
      if (!issueId) throw new Error("payload without issue id");
      const answer = await validateTransition(kv(), issueId, locale);
      console.log(JSON.stringify({ event: "linkproof.validator", issueId, result: answer.result }));
      return answer;
    } catch (e) {
      const allow = validatorConfig.onError !== "block";
      console.error(JSON.stringify({ event: "linkproof.error", call: "validator", issueId, allow, error: String(e).slice(0, 200) }));
      return allow ? { result: true } : { result: false, errorMessage: t(locale, "validator.unavailable") };
    }
  };
}

export const validate = validatorWith(() => forgeKv);
