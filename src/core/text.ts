// Locale text for what the backend writes into Jira (fix-task summary and description). Same files as the panel: locales/*.json.
import en from "../../locales/en.json";
import ms from "../../locales/ms.json";
import { appConfig } from "./app-config";

type Dict = Record<string, string>;
const dicts: Record<string, Dict> = { en, ms };

/** Jira/Forge locale ("ms_MY", "en-US") → a locale the app ships; anything else falls back to English. */
export function pickLocale(locale: string | undefined): string {
  const lang = (locale ?? "").toLowerCase().split(/[-_]/)[0] ?? "";
  return appConfig.locales.includes(lang) && dicts[lang] ? lang : "en";
}

export function t(locale: string, key: string, params: Record<string, string | number> = {}): string {
  const dict = dicts[pickLocale(locale)]!;
  const template = dict[key] ?? (en as Dict)[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (m, name: string) => (name in params ? String(params[name]) : m));
}
