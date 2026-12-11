// Typed view of the backend part of config/checks.json (`app`, `selftest`). Code reads limits and lists here; it holds none.
import raw from "../../config/checks.json";
import type { Threshold } from "../../engine";

export interface AppConfig {
  maxLinksPerItem: Threshold;
  maxUrlChars: Threshold;
  maxCampaignChars: Threshold;
  maxSummaryChars: Threshold;
  /** How many links the panel checks at the same time (one resolver call per link, D13). */
  panelConcurrentChecks: Threshold;
  statusProperty: string;
  fixTaskLabels: string[];
  fieldIdPattern: string;
  locales: string[];
}

export const appConfig: AppConfig = raw.app as AppConfig;
export const selftestUrls: readonly string[] = raw.selftest.urls;
