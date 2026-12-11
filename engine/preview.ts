// What a share card would show, read from the same tags the checks read. The panel draws its preview cards from this, so the
// card is the page's real tags, not a guess. Values are clipped to text.previewMaxChars; the image is kept only when it is an
// absolute https:// address (anything else is what the og-image check already reports).
import type { ChecksConfig } from "./config";
import { first, type PageMeta } from "./html";

export interface Preview {
  /** og:title, else twitter:title, else the page <title>. */
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  /** Host name of the page the card links to (after redirects). */
  host: string;
  card?: string;
}

const clip = (s: string | undefined, max: number) => {
  if (!s) return undefined;
  const chars = [...s.trim()];
  return chars.length <= max ? chars.join("") : `${chars.slice(0, max - 1).join("")}…`;
};

function httpsImage(page: PageMeta): string | undefined {
  const raw = first(page, "og:image") ?? first(page, "og:image:url") ?? first(page, "og:image:secure_url") ?? first(page, "twitter:image");
  if (!raw || !URL.canParse(raw)) return undefined;
  const url = new URL(raw);
  return url.protocol === "https:" ? url.href : undefined;
}

export function readPreview(page: PageMeta, pageUrl: string, cfg: ChecksConfig): Preview {
  const max = cfg.text.previewMaxChars.value;
  const out: Preview = { host: new URL(pageUrl).hostname };
  const title = clip(first(page, "og:title") ?? first(page, "twitter:title") ?? page.title, max);
  const description = clip(first(page, "og:description") ?? first(page, "twitter:description") ?? first(page, "description"), max);
  const image = httpsImage(page);
  const siteName = clip(first(page, "og:site_name"), max);
  const card = first(page, "twitter:card");
  if (title) out.title = title;
  if (description) out.description = description;
  if (image) out.image = image;
  if (siteName) out.siteName = siteName;
  if (card) out.card = card;
  return out;
}
