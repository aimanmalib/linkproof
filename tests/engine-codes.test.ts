// One source for check texts: every engine code has its locale strings, and docs/CHECKS.md is generated, never stale.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PASS_CODES, PROBLEM_CODES } from "../engine/codes";
import { CHECK_IDS } from "../engine/result";
// @ts-expect-error plain ESM script without types
import { render } from "../scripts/checks-doc.mjs";
import en from "../locales/en.json";
import ms from "../locales/ms.json";
import cfg from "../config/checks.json";

const ALL = [...PASS_CODES, ...PROBLEM_CODES] as string[];

describe("codes ↔ locales ↔ docs", () => {
  for (const [lang, dict] of [["en", en], ["ms", ms]] as const) {
    it(`${lang}: every code has a reason, every problem code a fix, and no stray keys`, () => {
      const keys = Object.keys(dict);
      for (const c of ALL) expect(keys).toContain(`reason.${c}`);
      for (const c of PROBLEM_CODES) expect(keys).toContain(`fix.${c}`);
      for (const k of keys.filter((k) => k.startsWith("reason.") || k.startsWith("fix."))) {
        expect(ALL).toContain(k.replace(/^(reason|fix)\./, ""));
      }
      for (const id of CHECK_IDS) expect(keys).toContain(`check.${id}`);
    });
  }

  it("every code belongs to a known check", () => {
    for (const c of ALL) expect(CHECK_IDS).toContain(c.split(".")[0]);
  });

  it("docs/CHECKS.md matches config/checks.json (stale table = red; regenerate with --write)", () => {
    expect(readFileSync(new URL("../docs/CHECKS.md", import.meta.url), "utf8")).toBe(render());
  });

  it("CHECKS.md shows the 2 MB / 10 s / 5 redirects limits as configurable defaults, not platform limits", () => {
    const doc = render() as string;
    expect(doc).toContain(`| \`fetch.maxBodyBytes\` | ${cfg.fetch.maxBodyBytes.value} | default threshold, configurable |`);
    expect(doc).toContain(`| \`fetch.timeoutMs\` | ${cfg.fetch.timeoutMs.value} | default threshold, configurable |`);
    expect(doc).toContain(`| \`fetch.maxRedirects\` | ${cfg.fetch.maxRedirects.value} | default threshold, configurable |`);
  });
});
