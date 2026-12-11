// The panel and the summary page (L7) must take their colours from the Jira theme, not the OS colour scheme.
// Regression: hardcoded hex + prefers-color-scheme gave light text on Jira's white panel when the OS was dark.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PAGES = [
  ["panel", "panel.css"],
  ["summary", "summary.css"],
] as const;
const srcOf = (page: string) => path.resolve(__dirname, "..", "static", page, "src");
const cssOf = (page: string, file: string) => readFileSync(path.join(srcOf(page), file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
// Strips // and /* */ comments while leaving string literals intact, so a comment that mentions the call
// cannot satisfy the check (a string such as "locales/*.json" is not a block comment, though a plain regex reads it as one).
function stripComments(code: string): string {
  let out = "";
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      while (j < code.length && code[j] !== c) j += code[j] === "\\" ? 2 : 1;
      out += code.slice(i, j + 1);
      i = j;
    } else if (c === "/" && code[i + 1] === "/") {
      while (i < code.length && code[i] !== "\n") i++;
      out += "\n";
    } else if (c === "/" && code[i + 1] === "*") {
      const end = code.indexOf("*/", i + 2);
      i = end < 0 ? code.length : end + 1;
    } else out += c;
  }
  return out;
}
describe.each(PAGES)("%s theme", (page, file) => {
  const css = cssOf(page, file);
  const main = stripComments(readFileSync(path.join(srcOf(page), "main.tsx"), "utf8"));

  it("does not switch theme on the OS colour scheme", () => {
    expect(css).not.toMatch(/prefers-color-scheme/);
  });

  it("uses a design token for every colour, hex only as var() fallback", () => {
    const withoutVars = css.replace(/var\(--ds-[a-z-]+,\s*#[0-9a-f]{3,8}\)/gi, "");
    expect(withoutVars).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(css).toMatch(/var\(--ds-text\b/);
  });

  it("enables Jira theming in the panel entry point", () => {
    expect(main).toMatch(/await\s+view\.theme\.enable\(\s*\)/);
  });
});
