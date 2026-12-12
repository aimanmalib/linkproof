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
    expect(tmpl).toContain('id="panel-a" src="assets/p-kosong.png"');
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
});
