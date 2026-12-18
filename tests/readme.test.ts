// J5: the README carries the measured corpus sentence word for word (scripts/korpus.mjs impact()), every relative file it links or
// shows exists in the repo, and the Malay README keeps the same head (logo, name, badges) as the English one.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { aggregate, impact, RESULTS } from "../scripts/korpus.mjs";

const akar = path.resolve(__dirname, "..");
const read = (p: string) => readFileSync(path.join(akar, p), "utf8");
const FILES = ["README.md", "README.ms.md"];

/** Relative targets of markdown links/images and HTML src/href, without anchors; external and mail links skipped. */
export function relativeTargets(md: string): string[] {
  const out = new Set<string>();
  const add = (t: string) => {
    const p = t.trim().split("#")[0];
    if (p && !/^[a-z]+:/i.test(p)) out.add(p);
  };
  for (const m of md.matchAll(/\]\(([^)\s]+)\)/g)) add(m[1] ?? "");
  for (const m of md.matchAll(/\b(?:src|href)="([^"]+)"/g)) add(m[1] ?? "");
  return [...out];
}

describe("README (J5)", () => {
  it("English README states the corpus numbers exactly as TEST-RESULTS generates them (hero line + full sentence)", () => {
    const a = aggregate(JSON.parse(read(RESULTS)));
    const readme = read("README.md");
    expect(readme).toContain(impact(a));
    const hero = readme.split("\n").find((l) => l.startsWith("On ") && l.includes("live public pages"));
    expect(hero).toBe(`On ${a.links} live public pages we own, Linkproof flagged ${a.pages.fail} with a failing check; the slowest answered in ${(a.maxMs / 1000).toFixed(1)} s.`);
  });

  for (const f of FILES) {
    it(`${f}: every relative link and image exists`, () => {
      const targets = relativeTargets(read(f));
      expect(targets.length).toBeGreaterThan(5);
      expect(targets.filter((t) => !existsSync(path.join(akar, t)))).toEqual([]);
    });
  }

  it("Malay README keeps the English head (logo, name, badges)", () => {
    const head = (t: string) => t.slice(0, t.indexOf("<p align=\"center\"><b>"));
    expect(head(read("README.ms.md"))).toBe(head(read("README.md")));
  });

  // N9 (3): the demo video sits in the link row under the title of both READMEs, and both point at the same video (N8 swaps it).
  it("both READMEs link the same demo video in the head link row", () => {
    const videos = (t: string) => {
      const row = t.slice(t.indexOf("<p align=\"center\"><b>"), t.indexOf("</p>", t.indexOf("<p align=\"center\"><b>")));
      return [...row.matchAll(/href="(https:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=)[\w-]{11})"/g)].map((m) => m[1]);
    };
    const en = videos(read("README.md"));
    expect(en).toHaveLength(1);
    expect(videos(read("README.ms.md"))).toEqual(en);
  });
});
