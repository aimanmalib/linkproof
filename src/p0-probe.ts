// P0 egress probe (PELAN L1): measures one outbound GET per fixed target from the Forge runtime.
// No input URL is accepted, so the trigger cannot be used as an open fetch proxy. Removed again in L1 after the measurement.
import { fetch } from "@forge/api";
import probeConfig from "../config/p0-probe.json";

type Target = { id: string; url: string; redirect: "follow" | "manual"; headers?: Record<string, string>; keepBody?: boolean };

async function readCapped(body: unknown, cap: number): Promise<{ bytes: number; capped: boolean; streamed: boolean }> {
  const iterable = body as AsyncIterable<Uint8Array> | null;
  if (!iterable || typeof (iterable as { [Symbol.asyncIterator]?: unknown })[Symbol.asyncIterator] !== "function") {
    return { bytes: -1, capped: false, streamed: false };
  }
  let bytes = 0;
  for await (const chunk of iterable) {
    bytes += chunk.length;
    if (bytes > cap) return { bytes, capped: true, streamed: true };
  }
  return { bytes, capped: false, streamed: true };
}

async function measure(t: Target, cap: number) {
  const started = Date.now();
  try {
    const res = await fetch(t.url, { method: "GET", redirect: t.redirect, headers: t.headers });
    const headersMs = Date.now() - started;
    const headers: Record<string, string> = {};
    res.headers.forEach((value: string, name: string) => {
      headers[name] = name === "set-cookie" ? "(redacted)" : value.slice(0, 200);
    });
    // The typed Response omits the node-fetch stream and final URL; the probe records whether they exist at runtime.
    const raw = res as unknown as { body?: unknown; url?: string };
    const text = t.keepBody ? (await res.text()).slice(0, 1500) : undefined;
    const body = t.keepBody ? { bytes: text?.length ?? 0, capped: false, streamed: false } : await readCapped(raw.body, cap);
    return { id: t.id, url: t.url, redirect: t.redirect, status: res.status, finalUrl: raw.url ?? null, headersMs, totalMs: Date.now() - started, body, headers, text };
  } catch (err) {
    return { id: t.id, url: t.url, redirect: t.redirect, error: String(err).slice(0, 300), totalMs: Date.now() - started };
  }
}

export async function run() {
  const started = Date.now();
  const results = [];
  for (const t of probeConfig.targets as Target[]) results.push(await measure(t, probeConfig.bodyCapBytes));
  const report = { event: "linkproof.p0-probe", node: process.version, totalMs: Date.now() - started, results };
  console.log(JSON.stringify(report));
  return { statusCode: 200, headers: { "Content-Type": ["application/json"] }, body: JSON.stringify(report) };
}
