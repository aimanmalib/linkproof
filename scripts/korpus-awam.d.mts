import type { Fetcher, Resolver } from "../engine";
export const SAMPLE: string;
export const PUBLIC_RESULTS: string;
export const PUBLIC_START: string;
export const PUBLIC_END: string;
export function median(xs: number[]): number;
export function sha256(s: string): string;
export function sampleRanks(seed: number, n: number, maxRank: number): number[];
export function listDomains(csv: string, maxRank: number): Map<number, string>;
export function pageUrl(domain: string): string;
export function pageVerdict(results: { id: string; verdict: string }[]): "pass" | "warn" | "fail";
export function memoFetcher(fetcher: Fetcher, readCapped: unknown, max: number): Fetcher & { stopRecording(): void };
export interface PublicPage {
  rank: number;
  urlSha256: string;
  answered: boolean;
  skipped: "robots-disallow" | "robots-unreachable" | null;
  verdict: "pass" | "warn" | "fail" | null;
  hops?: number;
  ms?: number;
  error?: string;
  results: { id: string; verdict: string; reason: string }[];
}
export function robotsGate(url: string, e: unknown, o: { fetcher: Fetcher; cfg: unknown; resolve?: Resolver }): Promise<string | null>;
export function checkPublic(rank: number, domain: string, e: unknown, base: { fetcher: Fetcher; cfg: unknown; resolve?: Resolver }): Promise<PublicPage>;
export function runPool(todo: [number, string][], limit: number, one: (rank: number, domain: string) => Promise<PublicPage>, log?: (p: PublicPage) => void): Promise<PublicPage[]>;
export interface PublicAggregate {
  tried: number;
  answered: number;
  robotsDisallow: number;
  robotsUnreachable: number;
  noAnswer: number;
  failing: number;
  warnOnly: number;
  redirected: number;
  perCheck: { id: string; pass: number; warn: number; fail: number }[];
  medianMs: number;
  maxMs: number;
}
export function aggregatePublic(data: { pages: PublicPage[] }): PublicAggregate;
export function publicImpact(a: PublicAggregate, en: Record<string, string>): string;
export function renderPublic(data: unknown, sample: unknown, en: Record<string, string>): string;
export function applyPublic(doc: string, block: string): string;
