// Panel text: the same locales/*.json and formatter the backend uses for Jira text (src/core/text.ts), so EN/BM never drift.
import { createContext, useContext } from "react";
import { pickLocale, t as format } from "../../../src/core/text";

export type T = (key: string, params?: Record<string, string | number>) => string;

export function translator(locale: string | undefined): { t: T; lang: string } {
  const lang = pickLocale(locale);
  return { lang, t: (key, params) => format(lang, key, params) };
}

export const TextContext = createContext(translator("en"));
export const useT = () => useContext(TextContext).t;

/** Check time in the reader's language, e.g. «14 Dec 2026, 10:00». */
export function useWhen(): (iso: string) => string {
  const { lang } = useContext(TextContext);
  return (iso) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short" }).format(d);
  };
}

/** Error answer → one sentence: `error.<code>` (with its params), plus the engine reason for a link that cannot be checked. */
export function errorText(t: T, fail: { error: string; reason?: string; params?: Record<string, string | number> }): string {
  const head = t(`error.${fail.error}`, fail.params);
  return fail.reason ? `${head} ${t(fail.reason)}` : head;
}
