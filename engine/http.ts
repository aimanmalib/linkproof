// Fetching under the engine's rules: injected fetcher, one deadline per checked URL, body read as a stream and stopped at
// the cap, redirects followed by hand (D12) with every hop re-admitted. `http:` hops are refused (D11: the Forge egress
// proxy rejects them), so the engine never pretends it read an http page.
import type { ChecksConfig } from "./config";
import { admitUrl, isPrivateAddress, type AdmitReason } from "./guard";

export interface HeaderBag {
  get(name: string): string | null;
}
export interface FetchRequest {
  url: string;
  headers: Record<string, string>;
  signal: AbortSignal;
}
export interface FetchResponse {
  status: number;
  headers: HeaderBag;
  body?: AsyncIterable<Uint8Array | string> | null;
}
/** The one I/O point. A standard `fetch(url, { headers, signal, redirect: "manual" })` already has this shape. */
export type Fetcher = (req: FetchRequest) => Promise<FetchResponse>;
/** Optional name lookup (not available everywhere); when given, private ranges are refused after resolution. */
export type Resolver = (host: string) => Promise<string[]>;

export type FetchError =
  | AdmitReason
  | "insecure"
  | "private-address"
  | "timeout"
  | "network"
  | "too-many-redirects"
  | "redirect-without-location"
  | "body-too-large";

export interface Hop {
  url: string;
  status: number;
}
export type Fetched =
  | { ok: true; url: string; status: number; headers: HeaderBag; body: Uint8Array; chain: Hop[] }
  | { ok: false; error: FetchError; url: string; chain: Hop[] };

export class Deadline {
  private readonly end: number;
  constructor(ms: number, private readonly clock: () => number = Date.now) {
    this.end = clock() + ms;
  }
  remaining(): number {
    return Math.max(0, this.end - this.clock());
  }
}

class Timeout extends Error {}

async function within<T>(work: Promise<T>, deadline: Deadline, ctl: AbortController): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expire = new Promise<never>((_, reject) => {
    timer = setTimeout(() => (ctl.abort(), reject(new Timeout())), deadline.remaining());
  });
  try {
    return await Promise.race([work, expire]);
  } finally {
    clearTimeout(timer);
  }
}

const encoder = new TextEncoder();

/** Reads at most `max` bytes; `over` is true when the body had more. */
export async function readCapped(body: FetchResponse["body"], max: number): Promise<{ bytes: Uint8Array; over: boolean }> {
  const parts: Uint8Array[] = [];
  let total = 0;
  let over = false;
  if (body) {
    for await (const chunk of body) {
      const part = typeof chunk === "string" ? encoder.encode(chunk) : chunk;
      if (total + part.length > max) {
        parts.push(part.subarray(0, max - total));
        total = max;
        over = true;
        break; // leaving the loop cancels the stream
      }
      parts.push(part);
      total += part.length;
    }
  }
  const bytes = new Uint8Array(total);
  let at = 0;
  for (const p of parts) (bytes.set(p, at), (at += p.length));
  return { bytes, over };
}

const REDIRECTS = new Set([301, 302, 303, 307, 308]);

export interface ChainOptions {
  fetcher: Fetcher;
  cfg: ChecksConfig;
  deadline: Deadline;
  maxBytes: number;
  accept?: string;
  resolve?: Resolver;
  /** Keep the first maxBytes instead of failing (robots.txt: RFC 9309 asks for at least 500 KiB to be parsed). */
  truncate?: boolean;
}

export async function fetchChain(start: string, o: ChainOptions): Promise<Fetched> {
  const chain: Hop[] = [];
  let url = start;
  for (let hop = 0; ; hop++) {
    const admitted = admitUrl(url, o.cfg);
    if (!admitted.ok) return { ok: false, error: admitted.reason, url, chain };
    if (admitted.url.protocol === "http:") return { ok: false, error: "insecure", url, chain };
    if (o.resolve) {
      const addrs = await o.resolve(admitted.url.hostname).catch(() => [] as string[]);
      if (addrs.some(isPrivateAddress)) return { ok: false, error: "private-address", url, chain };
    }
    const ctl = new AbortController();
    const headers = { "user-agent": o.cfg.fetch.userAgent, accept: o.accept ?? o.cfg.fetch.accept };
    let res: FetchResponse;
    try {
      res = await within(o.fetcher({ url: admitted.url.href, headers, signal: ctl.signal }), o.deadline, ctl);
    } catch (e) {
      return { ok: false, error: e instanceof Timeout ? "timeout" : "network", url, chain };
    }
    chain.push({ url: admitted.url.href, status: res.status });
    if (REDIRECTS.has(res.status)) {
      const location = res.headers.get("location");
      if (!location) return { ok: false, error: "redirect-without-location", url, chain };
      if (hop >= o.cfg.fetch.maxRedirects.value) return { ok: false, error: "too-many-redirects", url, chain };
      try {
        url = new URL(location, admitted.url).href;
      } catch {
        return { ok: false, error: "not-a-url", url: location, chain };
      }
      continue;
    }
    try {
      const { bytes, over } = await within(readCapped(res.body, o.maxBytes), o.deadline, ctl);
      if (over && !o.truncate) return { ok: false, error: "body-too-large", url, chain };
      return { ok: true, url: admitted.url.href, status: res.status, headers: res.headers, body: bytes, chain };
    } catch (e) {
      return { ok: false, error: e instanceof Timeout ? "timeout" : "network", url, chain };
    }
  }
}
