import kit from "@/kit.config.json";

// Identity of this entry (name, URL, event, accent, radius, links) lives in kit.config.json.
export const config = kit as {
  name: string;
  slug: string;
  url: string;
  repo: string;
  slides: string;
  /** Demo video page (a YouTube link); embedded on the front page when set. */
  video: string;
  /** Jira install link of the judges' app (Forge distribution link); the install button appears when set. */
  install: string;
  event: string;
  defaultLocale: string;
  locales: string[];
  theme: "light" | "dark";
  accent: string;
  radius: number;
  currencySymbol: string;
  /** Launch switch (lib/launch.ts): the waiting page is public until publicAt; dates are shown in timeZone. */
  site: { publicAt: string; previewCookieDays: number; timeZone: string };
  /** /privacy and /support: date of the last text change (YYYY-MM-DD) and an optional public contact address. */
  policy: { updated: string; contact: string };
};

/** Public address. KIT_URL overrides kit.config.json for local checks and previews; production reads the file. */
export const siteUrl = (process.env.KIT_URL || config.url).replace(/\/$/, "");

/** YouTube watch/short/embed link → privacy-enhanced embed URL; anything else → null (not embedded). */
export function videoEmbed(link: string): string | null {
  if (!URL.canParse(link)) return null;
  const u = new URL(link);
  const host = u.hostname.replace(/^www\./, "");
  const id =
    host === "youtu.be" ? u.pathname.slice(1) : host === "youtube.com" ? (u.searchParams.get("v") ?? u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1]) : null;
  return id && /^[\w-]{6,}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}
