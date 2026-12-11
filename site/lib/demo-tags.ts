import { readFile } from "node:fs/promises";
import { join } from "node:path";
import demoPages from "@/data/demo-pages.json";
import { robotsAllows } from "@/lib/robots-match";
import { robotsRules } from "@/lib/robots-rules";

// Reads the share tags of one demo fixture from the file the site serves, so the waiting page shows the real card,
// not a copy of it. This is a few-line reader for OUR OWN fixture; the Jira app's checks live in engine/ (PELAN L3).
const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}="([^"]*)"`, "i"))?.[1];
const unescape = (s: string) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&amp;/g, "&");

export type DemoCard = {
  path: string;
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  host: string;
  checks: { id: "image" | "text" | "index" | "robots" | "utm"; pass: boolean }[];
};

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"];

export async function demoCard(id: string): Promise<DemoCard> {
  const html = await readFile(join(process.cwd(), "public", "demo", id, "index.html"), "utf8");
  const meta: Record<string, string> = {};
  for (const tag of html.match(/<meta\s[^>]*>/gi) ?? []) {
    const key = attr(tag, "property") ?? attr(tag, "name");
    const value = attr(tag, "content");
    if (key && value !== undefined) meta[key.toLowerCase()] = unescape(value);
  }
  const path = `${demoPages.base}/${id}`;
  const campaign = html.match(/<a class="cta" href="([^"]*)"/)?.[1];
  const params = campaign ? [...new URL(unescape(campaign), "https://x.invalid").searchParams.keys()] : [];
  const utmClean = UTM_KEYS.every((k) => params.includes(k)) && params.every((k) => !/^utm_/i.test(k) || UTM_KEYS.includes(k));
  const bots = demoPages.previewBots;
  return {
    path,
    title: meta["og:title"],
    description: meta["og:description"],
    image: meta["og:image"],
    siteName: meta["og:site_name"],
    host: meta["og:url"] ? new URL(meta["og:url"]).host : "",
    checks: [
      { id: "image", pass: Boolean(meta["og:image"]) },
      { id: "text", pass: Boolean(meta["og:title"] && meta["og:description"]) },
      { id: "index", pass: !/noindex/i.test(meta.robots ?? "") },
      { id: "robots", pass: bots.every((bot) => robotsAllows(robotsRules(demoPages), bot, path)) },
      { id: "utm", pass: utmClean },
    ],
  };
}
