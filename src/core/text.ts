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
  return plurals(pickLocale(locale), template, params).replace(/\{(\w+)\}/g, (m, name: string) =>
    name in params ? String(params[name]) : m,
  );
}

/**
 * ICU-style plural blocks, one level deep: `{items, plural, one {# work item} other {# work items}}`. The category comes from
 * Intl.PluralRules for the locale (English: one/other; Malay: other only), `=0`-style exact matches win, `other` is the fallback,
 * and `#` inside the chosen branch is the number. A block whose parameter is missing is left as written.
 */
const PLURAL = /\{(\w+),\s*plural,((?:\s*=?\w+\s*\{[^{}]*\})+)\s*\}/g;
const BRANCH = /(=?\w+)\s*\{([^{}]*)\}/g;

function plurals(lang: string, template: string, params: Record<string, string | number>): string {
  return template.replace(PLURAL, (whole, name: string, body: string) => {
    const n = Number(params[name]);
    if (!(name in params) || Number.isNaN(n)) return whole;
    const branches = new Map([...body.matchAll(BRANCH)].map((m) => [m[1]!, m[2]!]));
    const pick = branches.get(`=${n}`) ?? branches.get(new Intl.PluralRules(lang).select(n)) ?? branches.get("other") ?? whole;
    return pick.replace(/#/g, String(n));
  });
}
