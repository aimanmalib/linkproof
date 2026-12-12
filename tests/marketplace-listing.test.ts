// Marketplace listing material (PELAN M0, D55): docs/marketplace/listing.json is the source of the form's text fields and
// images. Every field must fit the limits Atlassian publishes (limits.json), LISTING.md (what the person filling the form
// copies from) must say the same, the two images must have the exact sizes, and no text may name a third-party platform.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");
const dir = path.join(root, "docs", "marketplace");
const json = (file: string) => JSON.parse(readFileSync(path.join(dir, file), "utf8"));
const text = (file: string) => readFileSync(path.join(dir, file), "utf8");
const listing = json("listing.json");
const limits = json("limits.json");
const site = JSON.parse(readFileSync(path.join(root, "site", "kit.config.json"), "utf8"));

// Markdown → plain words: drop emphasis and code marks, join wrapped lines.
const plain = (s: string) => s.replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();

function pngSize(file: string): { width: number; height: number } {
  const b = readFileSync(path.join(dir, file));
  expect(b.subarray(0, 8).toString("hex"), `${file} is not a PNG`).toBe("89504e470d0a1a0a");
  expect(b.subarray(12, 16).toString("ascii")).toBe("IHDR");
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

describe("listing.json fields", () => {
  it("has every text field, within the published limits", () => {
    for (const key of ["name", "product", "hosting", "pricing", "tagline", "summary"]) {
      expect(typeof listing[key], key).toBe("string");
      expect(listing[key].trim().length, key).toBeGreaterThan(0);
    }
    expect(listing.tagline.length).toBeLessThanOrEqual(limits.taglineMax);
    expect(listing.summary.length).toBeLessThanOrEqual(limits.summaryMax);
    expect(listing.highlights).toHaveLength(limits.highlights);
    for (const h of listing.highlights) {
      expect(h.title.length, h.title).toBeLessThanOrEqual(limits.highlightTitleMax);
      expect(h.body.length, h.title).toBeLessThanOrEqual(limits.highlightBodyMax);
      expect(h.body.length, h.title).toBeGreaterThan(0);
    }
    expect(listing.categories.length).toBeGreaterThan(0);
  });

  it("is the free Jira app (D5: no payment)", () => {
    expect(listing.name).toBe(site.name);
    expect(listing.product).toBe("Jira");
    expect(listing.pricing).toBe("free");
  });

  it("links to the site's documentation, privacy and support pages, which open before launch", () => {
    const launch = readFileSync(path.join(root, "site", "lib", "launch.ts"), "utf8");
    const open = JSON.parse(launch.match(/ALWAYS_OPEN = (\[[^\]]*\])/)![1]!.replace(/'/g, '"'));
    expect(new URL(listing.links.documentation).origin).toBe(new URL(site.url).origin);
    for (const page of ["privacy", "support"]) {
      const url = new URL(listing.links[page]);
      expect(url.origin, page).toBe(new URL(site.url).origin);
      expect(url.protocol).toBe("https:");
      expect(open, page).toContain(url.pathname);
      expect(existsSync(path.join(root, "site", "app", "(launch)", page)), page).toBe(true);
    }
  });
});

describe("LISTING.md says what listing.json says", () => {
  const md = text("LISTING.md");
  const section = (title: string) => plain((md.split(`\n## ${title}\n`)[1] ?? "").split("\n## ")[0] ?? "");

  it("name, tagline and summary", () => {
    expect(section("App name")).toBe(listing.name);
    expect(section("Tagline")).toBe(listing.tagline);
    expect(section("Summary")).toBe(listing.summary);
  });

  it("the three highlights, in order", () => {
    const items = section("Highlights").split(/\s?\d\. /).filter(Boolean);
    expect(items).toEqual(listing.highlights.map((h: { title: string; body: string }) => `${h.title} ${h.body}`));
  });

  it("the privacy and support links", () => {
    for (const page of ["privacy", "support"]) expect(md).toContain(listing.links[page]);
  });
});

describe("listing images", () => {
  it.each(["logo", "banner"] as const)("%s has the exact size of the form", (kind) => {
    const file = listing.images[kind];
    expect(limits[kind].formats).toContain(path.extname(file).slice(1));
    expect(pngSize(file)).toEqual({ width: limits[kind].width, height: limits[kind].height });
  });
});

describe("policy texts", () => {
  it.each([
    ["PRIVACY.md", "privacy"],
    ["SUPPORT.md", "support"],
  ])("%s points to its public page", (file, page) => {
    expect(text(file)).toContain(listing.links[page]);
  });

  it("PRIVACY.md states the stored data and that nothing goes to another service", () => {
    const p = plain(text("PRIVACY.md"));
    expect(p).toMatch(/Forge storage on the customer's Jira site/);
    expect(p).toMatch(/Nothing is sent to any other service/);
    expect(p).toMatch(/No user names, e-mail addresses or account ids are stored/);
  });
});

// Third-party platforms the share cards stand in for (PRD §6: generic styles, no trade names). Atlassian's own products
// (Jira, Forge, Rovo) are where the app runs, so they are allowed.
const PLATFORMS = ["facebook", "instagram", "twitter", "linkedin", "slack", "whatsapp", "telegram", "discord", "pinterest",
  "tiktok", "reddit", "imessage", "microsoft teams", "x.com"];

describe("no third-party platform names", () => {
  it.each(["listing.json", "LISTING.md", "PRIVACY.md", "SUPPORT.md"])("%s", (file) => {
    const words = text(file).toLowerCase();
    for (const name of PLATFORMS) expect(words, name).not.toMatch(new RegExp(`(^|[^a-z])${name.replace(".", "\\.").replace(" ", "\\s+")}([^a-z]|$)`));
  });
});
