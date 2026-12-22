// J3 video (V9 order): the film's numbers come from the product, not from the script. The held-transition scene shows the message
// the real validator gives for the five sample links with their golden verdicts; the product is on screen by V7's 15 s; every
// scene starts no later than its voice line; video/demo.srt is the burned-in captions of video/index.html (scripts/video-srt.mjs).
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { srtFromHtml } from "../scripts/video-srt.mjs";

vi.mock("@forge/kvs", () => ({ kvs: {}, WhereConditions: {} }));

const { validateTransition } = await import("../src/core/validator");
const { sample } = await import("../src/core/app-config");
const { keys, saveLinks } = await import("../src/core/store");
const { memoryKv } = await import("./helpers/fake-forge");

const film = JSON.parse(readFileSync("video/filem.json", "utf8"));
const tmpl = readFileSync("video/index.tmpl", "utf8");
const voice = new Map<string, number>(film.suara.map((s: { id: string; mula: number }) => [s.id, s.mula]));
const scenes = [...tmpl.matchAll(/id="s-([a-z]+)" class="clip scene" data-start="([0-9.]+)" data-duration="([0-9.]+)"/g)].map(
  (m) => ({ id: m[1]!, start: Number(m[2]), end: Number(m[2]) + Number(m[3]) }),
);
/** PRD §10 V7: the real product is on screen within the first 15 s. */
const V7_PRODUCT_BY_S = 15;

describe("video film (J3)", () => {
  it("shows the validator's real message for the sample links with their golden verdicts", async () => {
    const kv = memoryKv();
    const issue = "10001";
    await saveLinks(kv, issue, { urls: [...sample.urls] });
    for (const u of sample.urls) {
      const page = new URL(u).pathname.split("/").pop();
      const verdict = JSON.parse(readFileSync(`tests/golden/${page}.json`, "utf8")).verdict;
      await kv.set(keys.result(issue, u), { url: u, checkedAt: "2026-12-12T00:00:00.000Z", report: { verdict, results: [] } });
    }
    const out = await validateTransition(kv, issue, "en");
    expect(out.result).toBe(false);
    expect(film.teks.tahan_mesej).toBe(out.errorMessage);
  });

  it("puts the product panel on screen by V7's limit and keeps the V9 order with the held transition", () => {
    const panel = scenes.find((s) => s.id === "panel")!;
    expect(panel.start).toBeLessThanOrEqual(V7_PRODUCT_BY_S);
    // JG11b: the live recording of Load sample on production starts with the panel scene
    expect(tmpl).toMatch(new RegExp(`<video id="v-r1" class="clip rec" src="assets/r1-load-sample.mp4" data-start="${panel.start}"`));
    expect(scenes.map((s) => s.id)).toEqual(film.suara.map((s: { id: string }) => s.id));
    const ids = scenes.map((s) => s.id);
    expect(ids.indexOf("fix")).toBeLessThan(ids.indexOf("tahan"));
    expect(ids.indexOf("tahan")).toBeLessThan(ids.indexOf("ringkasan"));
  });

  it("starts each scene at or before its voice line, back to back, and ends with the film", () => {
    scenes.forEach((s, i) => {
      expect(s.start, s.id).toBeLessThanOrEqual(voice.get(s.id)!);
      if (i > 0) expect(s.start, s.id).toBeCloseTo(scenes[i - 1]!.end, 5);
    });
    expect(scenes.at(-1)!.end).toBeCloseTo(film.tempoh, 5);
  });

  it("ships video/demo.srt equal to the captions burned into video/index.html", () => {
    const html = readFileSync("video/index.html", "utf8");
    const srt = srtFromHtml(html);
    expect(srt.split("\n\n").filter(Boolean).length).toBe((html.match(/class="clip cap"/g) ?? []).length);
    expect(readFileSync("video/demo.srt", "utf8")).toBe(srt);
  });

  it("keeps the film inside PRD V1 (Linkproof 90–150 s) after the recordings lengthened two scenes (JG11b)", () => {
    expect(film.tempoh).toBeGreaterThanOrEqual(90);
    expect(film.tempoh).toBeLessThanOrEqual(150);
  });

  it("shows the JG9 public-pages numbers from the TEST-RESULTS block, naming no site or list (JG11b card)", () => {
    const tr = readFileSync("docs/TEST-RESULTS.md", "utf8");
    const block = tr.slice(tr.indexOf("<!-- korpus-awam:start"), tr.indexOf("<!-- korpus-awam:end"));
    const head = block.match(/\*\*(\d+) \((\d+)%\) with at least one failing check\*\*/);
    const answered = block.match(/answered \*\*(\d+)\*\*/);
    expect(head && answered, "TEST-RESULTS Public pages block").toBeTruthy();
    expect(film.teks.awam_angka).toBe(`${head![1]} of ${answered![1]}`);
    const rows = [...block.matchAll(/^\| ([^|]+?) \| (\d+) \| (\d+) \| (\d+) \|$/gm)]
      .filter((m) => !m[1]!.startsWith("UTM"))
      .map((m) => ({ check: m[1]!, fail: Number(m[4]) }))
      .sort((a, b) => b.fail - a.fail);
    expect([film.teks.awam_1, film.teks.awam_2, film.teks.awam_3]).toEqual(rows.slice(0, 3).map((r) => `${r.fail} × ${r.check}`));
    const median = block.match(/median ([0-9.]+) s/);
    expect(film.teks.awam_4).toBe(`median ${median![1]} s per page`);
    const card = ["awam_angka", "awam_t", "awam_1", "awam_2", "awam_3", "awam_4", "awam_sumber"].map((k) => film.teks[k]).join(" ");
    expect(card).not.toMatch(/majestic|\.com|\.net|\.org|:\/\//i);
    const scene = tmpl.slice(tmpl.indexOf('id="s-ukur"'), tmpl.indexOf('id="s-forge"'));
    for (const k of ["awam_angka", "awam_t", "awam_1", "awam_2", "awam_3", "awam_4", "awam_sumber"]) expect(scene, k).toContain(`{{${k}}}`);
  });

  it("states the real-page numbers the korpus run measured (README sentence, kept fresh by tests/readme.test.ts)", () => {
    const readme = readFileSync("README.md", "utf8");
    const m = readme.match(/On (\d+) live public pages we own, Linkproof flagged (\d+) with a failing check \(([^)]*)\); each page was answered in at most ([0-9.]+) s/);
    expect(m, "README korpus sentence").not.toBeNull();
    const [, total, flagged, parts, slowest] = m!;
    expect(film.teks.ukur_angka).toBe(`${flagged} of ${total}`);
    const perCheck = parts!.split(", ");
    expect([film.teks.ukur_1, film.teks.ukur_2, film.teks.ukur_3]).toEqual(perCheck);
    expect(film.teks.ukur_4).toBe(`slowest answer ${slowest} s`);
  });

  it("uses every real in-Jira crop listed in video/potong.json, each from a tracked capture", () => {
    const crops = JSON.parse(readFileSync("video/potong.json", "utf8")).potong as { keluar: string; sumber: string }[];
    expect(crops.length).toBeGreaterThan(0);
    for (const c of crops) {
      expect(tmpl, c.keluar).toContain(`src="${c.keluar}"`);
      expect(c.sumber.startsWith("docs/bukti/"), c.sumber).toBe(true);
      expect(() => readFileSync(c.sumber), c.sumber).not.toThrow();
    }
  });

  it("blurs every listed face a crop reaches (the film goes public; D71)", () => {
    type Box = [number, number, number, number];
    const cfg = JSON.parse(readFileSync("video/potong.json", "utf8")) as {
      potong: { keluar: string; sumber: string; kotak: Box; kabur?: Box[] }[];
      wajah: Record<string, Box[]>;
    };
    const meets = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    const covers = (k: Box, f: Box) => k[0] <= f[0] && k[1] <= f[1] && k[2] >= f[2] && k[3] >= f[3];
    for (const c of cfg.potong) {
      for (const f of cfg.wajah[c.sumber] ?? []) {
        if (!meets(c.kotak, f)) continue;
        expect((c.kabur ?? []).some((k) => covers(k, f)), `${c.keluar} shows a face at ${f}`).toBe(true);
      }
    }
    // JG11b replaced the one crop that reached a face (j-tahan) with a recording whose photos were hidden before capture, so
    // today no crop reaches a face; the loop above stays as the guard for any crop that does. No count is asserted: zero is correct.
    expect(Object.keys(cfg.wajah).length).toBeGreaterThan(0);
  });

  it("shows production captures for the failing checks, the confirm list and the MCP call, and no harness shot (N8, JG11b)", () => {
    for (const id of ["img-gambar", "img-robots", "img-fix", "img-mcp", "img-ringkasan"]) {
      expect(tmpl, id).toMatch(new RegExp(`id="${id}" src="assets/j-[a-z-]+\\.png"`));
    }
    expect([...tmpl.matchAll(/src="assets\/(p-[a-z-]+)\.png"/g)].map((m) => m[1])).toEqual([]);
    const ids = scenes.map((s) => s.id);
    expect(ids.indexOf("rovo")).toBeLessThan(ids.indexOf("mcp"));
  });

  it("opens the Ask Rovo scene on the answer, never on an empty frame (V12)", () => {
    const scene = tmpl.match(/id="s-rovo"[^>]* data-start="([\d.]+)"/);
    const reveal = tmpl.match(/tl\.fromTo\("#img-rovo",.*duration: ([\d.]+),.*, ([\d.]+)\);/);
    expect(scene && reveal, "s-rovo scene and #img-rovo reveal").toBeTruthy();
    const start = Number(scene![1]);
    const from = Number(reveal![2]);
    expect(from).toBeGreaterThanOrEqual(start);
    expect(from + Number(reveal![1]) - start).toBeLessThanOrEqual(0.6);
  });

  it("keeps the held-transition text out of the caption band (the recorded flag carries the message)", () => {
    const scene = tmpl.slice(tmpl.indexOf('id="s-tahan"'), tmpl.indexOf('id="s-rovo"'));
    expect(scene).not.toContain("{{tahan_mesej}}");
    expect(tmpl).toMatch(/<video id="v-r3f" [^>]*src="assets\/r3-held-flag\.mp4"[^>]*aria-label="\{\{tahan_mesej\}\}"/);
    expect(tmpl).not.toContain("#tahan-msg");
  });
});

