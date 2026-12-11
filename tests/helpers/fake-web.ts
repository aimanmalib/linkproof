// A tiny in-memory web for engine tests: url → response. Unknown URLs answer 404.
import type { FetchRequest, FetchResponse, Fetcher } from "../../engine/http";
import { defaultConfig, type ChecksConfig } from "../../engine/config";

export interface Page {
  status?: number;
  headers?: Record<string, string>;
  body?: string | Uint8Array;
  /** Body delivered in these chunks (for streaming tests). */
  chunks?: (string | Uint8Array)[];
}
export type Route = Page | ((req: FetchRequest) => Promise<FetchResponse> | FetchResponse);

export function headerBag(h: Record<string, string> = {}) {
  const lower = new Map(Object.entries(h).map(([k, v]) => [k.toLowerCase(), v]));
  return { get: (name: string) => lower.get(name.toLowerCase()) ?? null };
}

async function* stream(parts: (string | Uint8Array)[]) {
  for (const p of parts) yield p;
}

export function fakeWeb(routes: Record<string, Route>, seen: FetchRequest[] = []): Fetcher {
  return async (req) => {
    seen.push(req);
    const route = routes[req.url];
    if (typeof route === "function") return route(req);
    if (!route) return { status: 404, headers: headerBag({ "content-type": "text/plain" }), body: stream(["not found"]) };
    const parts = route.chunks ?? (route.body === undefined ? [] : [route.body]);
    return { status: route.status ?? 200, headers: headerBag(route.headers), body: stream(parts) };
  };
}

export const html = (head: string, body = "") => `<!doctype html><html><head>${head}</head><body>${body}</body></html>`;

/** Config copy with some values replaced (thresholds keep their source label). */
export function withConfig(patch: (c: ChecksConfig) => void): ChecksConfig {
  const c = structuredClone(defaultConfig);
  patch(c);
  return c;
}

export const never = () => new Promise<FetchResponse>(() => {});
