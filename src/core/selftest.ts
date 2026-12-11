// Development self-test (PELAN «Bukti hidup Forge»): checks the fixed demo URLs from config/checks.json `selftest.urls` with the
// SAME runCheck the panel resolver uses, and logs one line per URL (check ids + verdicts, no page content). It has no input:
// the function takes no request, so the trigger cannot be used to fetch a URL of the caller's choice.
import type { ChecksConfig, Fetcher } from "../../engine";
import { selftestUrls } from "./app-config";
import { runCheck, verdicts } from "./check";

export interface SelftestDeps {
  fetcher: Fetcher;
  config?: ChecksConfig;
  clock?: () => number;
  log?: (line: string) => void;
}

export interface SelftestLine {
  event: "linkproof.selftest";
  url: string;
  verdict: string;
  complete: boolean;
  checks: Record<string, string>;
  elapsedMs: number;
}

export async function runSelftest(d: SelftestDeps): Promise<SelftestLine[]> {
  const log = d.log ?? ((line: string) => console.log(line));
  // In parallel: each URL has its own deadline (fetch.timeoutMs), so the whole run stays within one deadline.
  const reports = await Promise.all(selftestUrls.map((url) => runCheck(url, { fetcher: d.fetcher, config: d.config, clock: d.clock })));
  return reports.map((r) => {
    const line: SelftestLine = {
      event: "linkproof.selftest",
      url: r.input,
      verdict: r.verdict,
      complete: r.complete,
      checks: verdicts(r),
      elapsedMs: r.elapsedMs,
    };
    log(JSON.stringify(line));
    return line;
  });
}
