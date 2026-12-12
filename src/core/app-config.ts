// Typed view of the backend part of config/checks.json (`app`, `sample`, `summary`). Code reads limits and lists here; it holds none.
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
/** «Load sample» (L6): the five demo campaign links and the campaign name their UTM tags carry. */
export const sample: { readonly campaign: string; readonly urls: readonly string[] } = raw.sample;
/** Project summary page (L7): list limits. */
export const summaryConfig: { readonly maxItems: Threshold; readonly pageSize: Threshold; readonly searchBatch: Threshold } = raw.summary;
/** Rovo agent actions (L8): how many work items one project answer lists (the project page lists them all). */
export const rovoConfig: { readonly maxItems: Threshold } = raw.rovo;
/** Workflow validator (R2): how many failing links the message names, and the answer when stored results cannot be read. */
export const validatorConfig: { readonly maxListedLinks: Threshold; readonly onError: "allow" | "block" } = raw.validator as never;
