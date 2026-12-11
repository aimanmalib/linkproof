// Typed view of config/checks.json. Code reads thresholds and lists from here; it never holds the values itself.
import raw from "../config/checks.json";

export type Threshold = { value: number; source: string };

export interface ChecksConfig {
  fetch: { timeoutMs: Threshold; maxBodyBytes: Threshold; maxRedirects: Threshold; userAgent: string; accept: string };
  guard: { schemes: string[]; blockedHosts: string[]; blockedSuffixes: string[]; requireDot: boolean };
  text: { titleMaxChars: Threshold; descriptionMaxChars: Threshold; previewMaxChars: Threshold };
  image: {
    maxBytes: Threshold;
    minWidth: Threshold;
    minHeight: Threshold;
    largeWidth: Threshold;
    largeHeight: Threshold;
    types: string[];
  };
  twitter: { cards: string[] };
  robots: { maxBytes: Threshold; previewBots: string[] };
  noindex: { directives: string[] };
  utm: { required: string[]; known: string[]; misspellings: Record<string, string>; maxEditDistance: Threshold };
}

export const defaultConfig: ChecksConfig = raw as ChecksConfig;
