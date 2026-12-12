// Types of the generated engine bundle (scripts/enjin-laman.mjs). tests/enjin-laman.test.ts assigns the real engine types to
// these, so the root typecheck fails when they drift.
export type Verdict = "pass" | "warn" | "fail";
export type CheckId = "http-status" | "og-text" | "og-image" | "twitter-card" | "noindex" | "robots-preview" | "utm";
export type Params = Record<string, string | number>;
export interface Finding { verdict: Verdict; code: string; params?: Params }
export interface CheckResult { id: CheckId; verdict: Verdict; reason: string; fix?: string; params?: Params; findings: Finding[] }
export interface Hop { url: string; status: number }
export interface Preview { title?: string; description?: string; image?: string; siteName?: string; host: string; card?: string }
export interface Report {
  input: string;
  url: string;
  finalUrl?: string;
  chain: Hop[];
  verdict: Verdict;
  complete: boolean;
  preview?: Preview;
  results: CheckResult[];
  elapsedMs: number;
}
export type FetchLike = (
  url: string,
  init: { headers: Record<string, string>; signal: AbortSignal; redirect: "manual"; cache: "no-store" },
) => Promise<Response>;
export declare function checkOnSite(url: string, siteUrl: string, origin: string, fetchImpl: FetchLike): Promise<Report>;
export declare function sections(report: Report): { key: string; results: CheckResult[] }[];
export declare const sample: { readonly campaign: string; readonly urls: readonly string[] };
export declare function text(locale: string, key: string, params?: Params): string;
