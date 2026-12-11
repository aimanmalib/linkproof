// THE link check of the Forge app. The panel resolver (handlers.checkLink) and the development webtrigger (selftest) both call
// runCheck, and nothing else in src/ calls the engine's checkUrl: tests/forge-selftest.test.ts proves it by spying on this module.
import { checkUrl, defaultConfig, type ChecksConfig, type Fetcher, type Report } from "../../engine";

export interface RunOptions {
  fetcher: Fetcher;
  config?: ChecksConfig;
  clock?: () => number;
  expectedCampaign?: string;
}

export function runCheck(url: string, o: RunOptions): Promise<Report> {
  return checkUrl(url, {
    fetcher: o.fetcher,
    config: o.config ?? defaultConfig,
    clock: o.clock,
    expectedCampaign: o.expectedCampaign || undefined,
  });
}

/** One line per check for logs: ids and verdicts only, never page content. */
export function verdicts(report: Report): Record<string, string> {
  return Object.fromEntries(report.results.map((r) => [r.id, r.verdict]));
}
