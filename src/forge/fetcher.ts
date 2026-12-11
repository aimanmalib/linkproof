// Engine Fetcher on top of the Forge egress `fetch` (P0 §3): redirects are never followed by the proxy (D12), the body is
// the runtime's async-iterable stream (read and capped by the engine), and a proxy refusal (`forge-proxy-error` header,
// e.g. UNSUPPORTED_URL for http://, D11) is a network error, not the page's own answer.
import type { Fetcher } from "../../engine";

type ForgeResponse = { status: number; headers: { get(name: string): string | null } };
export type ForgeFetch = (
  url: string,
  init: { method: string; headers: Record<string, string>; redirect: "manual"; signal: AbortSignal },
) => Promise<ForgeResponse>;

export class ProxyRefused extends Error {}

export function forgeFetcher(fetchFn: ForgeFetch): Fetcher {
  return async ({ url, headers, signal }) => {
    const res = await fetchFn(url, { method: "GET", headers, redirect: "manual", signal });
    const proxyError = res.headers.get("forge-proxy-error");
    if (proxyError) throw new ProxyRefused(proxyError);
    // The typed @forge/api Response omits `body`; at runtime it is a Node stream (async iterable), measured in P0 §3.
    const body = (res as { body?: AsyncIterable<Uint8Array> | null }).body ?? null;
    return { status: res.status, headers: { get: (n: string) => res.headers.get(n) }, body };
  };
}
