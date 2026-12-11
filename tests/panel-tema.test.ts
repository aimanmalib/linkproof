// The panel must take its colours from the Jira theme, not the OS colour scheme.
// Regression: hardcoded hex + prefers-color-scheme gave light text on Jira's white panel when the OS was dark.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const src = path.resolve(__dirname, "..", "static", "panel", "src");
const css = readFileSync(path.join(src, "panel.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const main = readFileSync(path.join(src, "main.ts"), "utf8");

describe("panel theme", () => {
  it("does not switch theme on the OS colour scheme", () => {
    expect(css).not.toMatch(/prefers-color-scheme/);
  });

  it("uses a design token for every colour, hex only as var() fallback", () => {
    const withoutVars = css.replace(/var\(--ds-[a-z-]+,\s*#[0-9a-f]{3,8}\)/gi, "");
    expect(withoutVars).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(css).toMatch(/var\(--ds-text\b/);
  });

  it("enables Jira theming in the panel entry point", () => {
    expect(main).toMatch(/view\.theme\.enable\(\)/);
  });
});
