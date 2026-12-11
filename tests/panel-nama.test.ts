// No third-party platform names in what the panel or the fix tasks show (PRD §6: no platform trade names in UI, screenshots,
// video). The preview bot user-agent tokens in config are data for the robots.txt check; they must not reach the text.
// Regression: reason.robots-preview.blocked listed every blocked bot by name.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { defaultConfig, type Report } from "../engine";
import { t } from "../src/core/text";

const golden = path.resolve(__dirname, "golden");
const reports: Report[] = readdirSync(golden).map((f) => JSON.parse(readFileSync(path.join(golden, f), "utf8")));
const bots = defaultConfig.robots.previewBots.map((b) => b.toLowerCase());

describe("no platform names in panel text", () => {
  it.each(["en", "ms"])("reason and fix text of every demo report (%s)", (lang) => {
    const shown: string[] = [];
    for (const r of reports) for (const c of r.results) {
      shown.push(t(lang, c.reason, c.params ?? {}));
      if (c.fix) shown.push(t(lang, c.fix, c.params ?? {}));
    }
    expect(shown.length).toBeGreaterThan(30);
    for (const s of shown) for (const b of bots) expect(s.toLowerCase(), s).not.toContain(b);
  });
});
