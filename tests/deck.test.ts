// J4: the final judge deck. docs/deck.pdf is the file deck/JANA.json names (same sha256, same kandungan), it stays within the
// slide budget with one heading per official criterion plus one bonus slide, the cover carries no `lead` (the deck engine paints
// `lead` in the accent colour; REKA allows the accent in at most two places per screen), and the "Measured on real pages" numbers
// are the ones the house corpus block in docs/TEST-RESULTS.md reports. The "What's next" slide (D70, required by the deck engine)
// names the same steps as "## What's next" in docs/SUBMISSION.md (regenerate: python3 -P -E ~/hackathon/pakej dek ~/linkproof).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const file = (p: string) => readFileSync(path.resolve(__dirname, "..", p));
const sha = (p: string) => createHash("sha256").update(file(p)).digest("hex");
const jana = JSON.parse(file("deck/JANA.json").toString("utf8"));
const deck = JSON.parse(file("deck/kandungan.json").toString("utf8"));
type Slide = { jenis?: string; tajuk: string; kriteria?: string; lead?: string; angka?: { nilai: string; label: string }[]; kaki?: string[]; langkah?: { nama: string; buka: string }[] };
const slides: Slide[] = deck.slaid;

const CRITERIA = ["Technological Implementation", "Design", "Potential Impact", "Innovation/Idea", "Presentation"];

describe("judge deck (J4)", () => {
  it("docs/deck.pdf and deck/kandungan.json are the files deck/JANA.json records", () => {
    expect(jana.pdf).toBe("docs/deck.pdf");
    expect(sha("docs/deck.pdf")).toBe(jana.sha256_pdf);
    expect(sha(jana.kandungan.fail)).toBe(jana.kandungan.sha256);
    expect(jana.slaid).toBe(slides.length);
  });

  it("at most 12 slides: a cover, every official criterion, exactly one bonus slide", () => {
    expect(slides.length).toBeLessThanOrEqual(12);
    expect(slides[0]?.jenis).toBe("kulit");
    const used = slides.slice(1).map((s) => s.kriteria);
    for (const c of CRITERIA) expect(used).toContain(c);
    expect(used.filter((c) => c === "Bonus")).toHaveLength(1);
    for (const c of used) expect([...CRITERIA, "Bonus"]).toContain(c);
  });

  it("no slide uses `lead` (painted in the accent colour by the engine)", () => {
    for (const s of slides) expect(s.lead, s.tajuk).toBeUndefined();
  });

  it("real-page numbers match the house corpus block in docs/TEST-RESULTS.md", () => {
    const doc = file("docs/TEST-RESULTS.md").toString("utf8");
    const links = doc.match(/, (\d+) links from/)?.[1];
    const failing = doc.match(/Pages \(UTM left out\): \*\*\d+ pass, \d+ warning, (\d+) fail\*\*/)?.[1];
    const slowest = doc.match(/slowest ([\d.]+ s) \(limit ([\d.]+) s\)/);
    const row = (name: string) => doc.match(new RegExp(`\\| ${name} \\| \\d+ \\| \\d+ \\| (\\d+) \\|`))?.[1];
    const real = slides.find((s) => s.tajuk === "Measured on real pages");
    expect(real?.kriteria).toBe("Potential Impact");
    expect(real?.angka?.map((a) => a.nilai)).toEqual([links, failing, slowest?.[1]]);
    expect(real?.angka?.[2]?.label).toContain(`limit of ${Number(slowest?.[2])} s`);
    expect(real?.kaki?.[0]).toBe(
      `What failed: search indexing on ${row("Search indexing")} pages, robots.txt blocking preview bots on ` +
        `${row("robots.txt and preview bots")}, a missing preview image on ${row("Preview image")}.`,
    );
  });

  it("one What's next slide whose steps are the bullets of docs/SUBMISSION.md", () => {
    const next = slides.filter((s) => s.jenis === "seterusnya");
    expect(next).toHaveLength(1);
    expect(next[0]?.tajuk).toBe("What's next");
    expect(CRITERIA).toContain(next[0]?.kriteria);
    const steps = next[0]?.langkah ?? [];
    expect(steps.length).toBeGreaterThanOrEqual(3);
    const section = file("docs/SUBMISSION.md").toString("utf8").split(/^## /m).find((x) => x.startsWith("What's next\n")) ?? "";
    expect(section.match(/^- /gm)).toHaveLength(steps.length);
    for (const s of steps) {
      expect(section.toLowerCase()).toContain(s.nama.toLowerCase());
      expect(s.buka.trim(), s.nama).not.toBe("");
    }
  });

  // J4s: the site serves the same deck. The ?v= in the link is the file's own sha, so a CDN never serves an older copy.
  it("site/public/deck.pdf is the recorded deck and the Slides link carries its version", () => {
    expect(sha("site/public/deck.pdf"), "run: cp docs/deck.pdf site/public/deck.pdf").toBe(jana.sha256_pdf);
    const kit = JSON.parse(file("site/kit.config.json").toString("utf8"));
    expect(kit.slides).toBe(`/deck.pdf?v=${jana.sha256_pdf.slice(0, 8)}`);
  });
});
