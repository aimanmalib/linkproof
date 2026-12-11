// Types for scripts/judges-doc.mjs (plain ESM script, used by tests/judges-doc.test.ts).
import type { Report, Verdict } from "../engine";

export interface JudgesRow {
  page: string;
  verdict: Verdict;
  passed: number;
  total: number;
  problems: { check: string; verdict: Verdict }[];
}
export const START: string;
export const END: string;
export function rowsFrom(reports: Pick<Report, "input" | "verdict" | "results">[]): JudgesRow[];
export function goldenRows(): JudgesRow[];
export function totals(rows: JudgesRow[]): { links: number; failing: number; tasks: number; status: "pass" | "warn" | "fail" };
export function render(rows?: JudgesRow[]): string;
export function apply(doc: string, block?: string): string;
