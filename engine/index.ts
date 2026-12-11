// Linkproof check engine: plain TypeScript, no Forge imports.
// The HTTP fetcher is injected, so the Forge resolver, the tests and the site run the same code.

export type Verdict = "pass" | "warn" | "fail";

export interface CheckResult {
  id: string;
  verdict: Verdict;
  reason: string;
  fix?: string;
}

export type Admission = { ok: true; url: URL } | { ok: false; reason: string };

const ALLOWED_SCHEMES = new Set(["http:", "https:"]);

/** First gate for any URL a user pastes: only http(s) gets past it. */
export function admitUrl(raw: string): Admission {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { ok: false, reason: "not-a-url" };
  }
  if (!ALLOWED_SCHEMES.has(url.protocol)) return { ok: false, reason: "scheme-not-allowed" };
  return { ok: true, url };
}
