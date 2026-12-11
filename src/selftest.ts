// Development webtrigger `selftest` (L4; removed from the manifest before production, J2). The request is ignored on purpose:
// the URL list is fixed in config/checks.json, so the trigger cannot fetch a URL of the caller's choice.
import { fetch } from "@forge/api";
import { runSelftest } from "./core/selftest";
import { forgeFetcher, type ForgeFetch } from "./forge/fetcher";

export async function run(_request?: unknown) {
  const lines = await runSelftest({ fetcher: forgeFetcher(fetch as unknown as ForgeFetch) });
  const summary = lines.map(({ url, verdict, checks }) => ({ url, verdict, checks }));
  return { statusCode: 200, headers: { "Content-Type": ["application/json"] }, body: JSON.stringify({ event: "linkproof.selftest", results: summary }) };
}
