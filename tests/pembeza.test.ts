// N11 (J6b, house judge round 2; the comparison notes stay on the host, D81): the «Isn't this a site checker?» paragraph answers why the check lives on the Jira work item.
// It sits at the end of «What it does» in the submission About, word for word in README.md under «What Linkproof does», and in
// Malay in README.ms.md under «Apa yang Linkproof buat». It names what only Linkproof does on the work item and no other product.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const akar = path.resolve(__dirname, "..");
const read = (p: string) => readFileSync(path.join(akar, p), "utf8");

/** Paragraph (joined to one line) that opens with `lead`, or "" when absent. */
export function paragraph(md: string, lead: string): string {
  const block = md.split(/\n\s*\n/).find((b) => b.trimStart().startsWith(lead));
  return block ? block.replace(/\s+/g, " ").trim() : "";
}

/** Text between two `## ` headings. */
function section(md: string, from: string, to: string): string {
  const a = md.indexOf(`\n## ${from}\n`);
  const b = md.indexOf(`\n## ${to}\n`, a + 1);
  if (a < 0 || b < 0) throw new Error(`missing section ${from} → ${to}`);
  return md.slice(a, b);
}

const EN_LEAD = "**Isn't this a site checker?**";
const MS_LEAD = "**Bukankah ini penyemak laman?**";
// What the paragraph must name (PELAN N11): per-bot robots.txt with RFC 9309, the card image, UTM against the work item,
// the launch transition held by the validator, fix tasks with re-check, the MCP tool.
const TERMS = ["robots.txt", "RFC 9309", "UTM", "`check_link`", "MCP"];
const EN_TERMS = ["each preview bot", "card image", "work item", "workflow validator", "fix task", "re-check"];
const MS_TERMS = ["setiap bot pratonton", "imej kad", "work item", "pengesah aliran kerja", "tugasan pembaikan", "menyemak semula"];
// Capitalised words allowed in the paragraph: sentence starts and our own terms. Any other proper noun (another product or tool)
// turns this red.
const ALLOWED = new Set(["Isn't", "A", "Linkproof", "It", "The", "RFC", "UTM", "MCP", "Bukankah", "Penyemak", "Ia", "Jawapannya"]);

function properNouns(p: string): string[] {
  return p
    .replace(/`[^`]*`/g, " ")
    .split(/[\s*:,.?()]+/)
    .filter((w) => /^[A-Z]/.test(w) && !ALLOWED.has(w));
}

describe("site checker answer (N11)", () => {
  const sub = read("docs/SUBMISSION.md");
  const en = read("README.md");
  const ms = read("README.ms.md");
  const p = paragraph(sub, EN_LEAD);

  it("closes «What it does» in the submission About, after the measured corpus sentence", () => {
    const what = section(sub, "What it does", "How we built it");
    expect(paragraph(what, EN_LEAD)).toBe(p);
    expect(p).not.toBe("");
    expect(what.indexOf(EN_LEAD)).toBeGreaterThan(what.indexOf("live public pages we own"));
  });

  it("English README carries the same paragraph under «What Linkproof does»", () => {
    expect(paragraph(section(en, "What Linkproof does", "Features"), EN_LEAD)).toBe(p);
  });

  it("Malay README carries the Malay paragraph under «Apa yang Linkproof buat»", () => {
    expect(paragraph(section(ms, "Apa yang Linkproof buat", "Ciri"), MS_LEAD)).not.toBe("");
  });

  it("names what Linkproof does on the work item, in both languages", () => {
    const m = paragraph(ms, MS_LEAD);
    for (const t of [...TERMS, ...EN_TERMS]) expect(p, t).toContain(t);
    for (const t of [...TERMS, ...MS_TERMS]) expect(m, t).toContain(t);
  });

  it("names no other product or tool, and no long dashes", () => {
    for (const x of [p, paragraph(ms, MS_LEAD)]) {
      expect(properNouns(x)).toEqual([]);
      expect(x).not.toMatch(/[—–]/);
    }
  });
});
