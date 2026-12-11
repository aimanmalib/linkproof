// Reads share tags from page HTML as text. Nothing on the page runs: comments, <script>, <style> and <template> bodies are
// cut out before the tag scan, so a tag written inside a script string is not mistaken for a real one.
export interface PageMeta {
  /** Lower-cased `property` or `name` → every `content` value, in document order. */
  meta: Map<string, string[]>;
  title?: string;
  canonical?: string;
}

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return NAMED[body.toLowerCase()] ?? whole;
  });
}

const ATTR = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

export function attributes(tag: string): Map<string, string> {
  const out = new Map<string, string>();
  const inner = tag.replace(/^<\s*[a-z0-9-]+/i, "").replace(/\/?>$/, "");
  for (const m of inner.matchAll(ATTR)) {
    const name = m[1]?.toLowerCase();
    if (name && !out.has(name)) out.set(name, decodeEntities(m[2] ?? m[3] ?? m[4] ?? ""));
  }
  return out;
}

const INERT = /<!--[\s\S]*?(?:-->|$)|<(script|style|template|noscript)\b[\s\S]*?(?:<\/\1\s*>|$)/gi;

export function readMeta(html: string): PageMeta {
  const text = html.replace(INERT, " ");
  const meta = new Map<string, string[]>();
  for (const m of text.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attributes(m[0]);
    const key = (a.get("property") ?? a.get("name") ?? a.get("http-equiv"))?.trim().toLowerCase();
    const content = a.get("content");
    if (!key || content === undefined) continue;
    meta.set(key, [...(meta.get(key) ?? []), content.trim()]);
  }
  const page: PageMeta = { meta };
  const title = text.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1];
  if (title !== undefined) page.title = decodeEntities(title).replace(/\s+/g, " ").trim();
  for (const m of text.matchAll(/<link\b[^>]*>/gi)) {
    const a = attributes(m[0]);
    if ((a.get("rel") ?? "").toLowerCase().split(/\s+/).includes("canonical") && a.get("href")) {
      page.canonical = a.get("href");
      break;
    }
  }
  return page;
}

/** First non-empty value for the key. */
export function first(page: PageMeta, key: string): string | undefined {
  return page.meta.get(key)?.find((v) => v !== "");
}
