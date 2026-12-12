// Types for scripts/banding-selftest.mjs (plain ESM script, used by tests/banding-selftest.test.ts).
import type { Report, Verdict } from "../engine";

export interface SelftestEvent {
  event: "linkproof.selftest";
  url: string;
  verdict: Verdict;
  checks: Record<string, Verdict>;
}
export function selftestEvents(text: string): Map<string, SelftestEvent>;
export function compare(events: Map<string, SelftestEvent>, goldens: Pick<Report, "input" | "verdict" | "results">[]): string[];
export function goldenReports(): Pick<Report, "input" | "verdict" | "results">[];
