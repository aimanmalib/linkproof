// Links read from one Jira field (PRD §6 item 1, optional setting): a URL field or text field holds a string, a rich text
// field holds ADF (text nodes + link marks). Every http(s) URL found is returned once, in order; the caller admits each.
const URL_RE = /https?:\/\/[^\s<>"'`]+/gi;
const TRAILING = /[.,;:!?)\]}>]+$/;

function fromText(text: string, out: string[]) {
  for (const m of text.match(URL_RE) ?? []) out.push(m.replace(TRAILING, ""));
}

function walk(value: unknown, out: string[], depth: number) {
  if (depth > 50 || value === null || value === undefined) return;
  if (typeof value === "string") return fromText(value, out);
  if (Array.isArray(value)) return value.forEach((v) => walk(v, out, depth + 1));
  if (typeof value !== "object") return;
  const node = value as { type?: unknown; text?: unknown; marks?: unknown; content?: unknown; attrs?: { url?: unknown } };
  if (Array.isArray(node.marks)) {
    for (const mark of node.marks as { type?: string; attrs?: { href?: unknown } }[]) {
      if (mark?.type === "link" && typeof mark.attrs?.href === "string") fromText(mark.attrs.href, out);
    }
  }
  if (node.type === "inlineCard" && typeof node.attrs?.url === "string") fromText(node.attrs.url, out);
  if (typeof node.text === "string") fromText(node.text, out);
  if (Array.isArray(node.content)) walk(node.content, out, depth + 1);
}

export function urlsInField(value: unknown): string[] {
  const out: string[] = [];
  walk(value, out, 0);
  return [...new Set(out)];
}
