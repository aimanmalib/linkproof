// JG11a: the recording plan (video/clips.json → video/CLIPS.md) and the folder check of scripts/semak-rakaman.mjs.
// ffprobe is passed in, so this runs without ffmpeg.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { defaultConfig } from "../engine/config";
import { checkUtm } from "../engine/utm";
import { clipsMd, folderProblems, planProblems, sceneWindows, type FolderIo, type Plan, type Probe } from "../scripts/semak-rakaman.mjs";

const read = (p: string) => readFileSync(fileURLToPath(new URL(`../${p}`, import.meta.url)), "utf8");
const plan: Plan = JSON.parse(read("video/clips.json"));
const filem = JSON.parse(read("video/filem.json"));
const locales = JSON.parse(read("locales/en.json"));
const checks = JSON.parse(read("config/checks.json"));

const video = (over: Partial<NonNullable<Probe["streams"]>[number]> = {}, duration = "12.0"): Probe => ({
  streams: [{ codec_type: "video", width: 1920, height: 1080, avg_frame_rate: "30/1", ...over }],
  format: { duration },
});

/** A delivered folder: every clip at a good length, unless a test says otherwise. */
function folder(o: { probes?: Record<string, Probe>; notes?: string; files?: string[] } = {}): FolderIo {
  const clips = plan.clips.map((c) => c.fail);
  const files = o.files ?? [...clips, plan.catatan];
  const notes = o.notes ?? clips.map((f) => `${f} | 2026-12-20T03:00Z | shown`).join("\n");
  return {
    files: () => files,
    read: () => notes,
    probe: (n) => o.probes?.[n] ?? video({}, String(plan.clips.find((c) => c.fail === n)!.saat.min + 4)),
  };
}
const problems = (io: FolderIo) => folderProblems(plan, io).problems;

describe("recording plan (video/clips.json)", () => {
  it("has at least two required clips that fit their scenes, with known locale keys", () => {
    expect(plan.clips.length).toBeGreaterThanOrEqual(2);
    expect(plan.clips.filter((c) => !c.pilihan).length).toBeGreaterThanOrEqual(2);
    expect(planProblems(plan, filem, locales)).toEqual([]);
  });

  it("puts r1 on the panel scene, r2 on the UTM scene and r3 on the held launch", () => {
    expect(plan.clips.map((c) => [c.fail.slice(0, 2), c.babak])).toEqual([["r1", "panel"], ["r2", "utm"], ["r3", "tahan"]]);
    const w = sceneWindows(filem);
    const at = (id: string) => filem.suara.find((s: { id: string }) => s.id === id).mula;
    expect(w.panel!.start).toBe(at("panel"));
    expect(w.panel!.end).toBe(at("gambar"));
    expect(w.tutup!.end).toBe(filem.tempoh);
  });

  it("flags a clip longer than its scene, an unknown scene and an unknown key", () => {
    const bad = structuredClone(plan);
    bad.clips[1]!.saat.min = 30;
    bad.clips[0]!.babak = "nowhere";
    bad.clips[2]!.terbaca = [{ kunci: "no.such.key" }];
    const p = planProblems(bad, filem, locales).join("\n");
    expect(p).toMatch(/r2-fix-recheck\.mp4: at least 30 s cannot fit/);
    expect(p).toMatch(/no scene nowhere/);
    expect(p).toMatch(/no locale key no\.such\.key/);
  });

  it("keeps video/CLIPS.md in step with clips.json, filem.json and locales (node scripts/semak-rakaman.mjs --write)", () => {
    expect(read("video/CLIPS.md")).toBe(clipsMd(plan, filem, locales));
  });

  it("r2 pastes the sample's bad-utm page with clean UTM tags for the sample campaign, which passes", () => {
    const r2 = plan.clips.find((c) => c.babak === "utm")!;
    const fixed = new URL(r2.tampal!);
    const bad = new URL(checks.sample.urls.find((u: string) => u.includes("/demo/bad-utm")));
    expect(fixed.origin + fixed.pathname).toBe(bad.origin + bad.pathname);
    expect(checkUtm(bad, defaultConfig, checks.sample.campaign).verdict).toBe("fail");
    const ok = checkUtm(fixed, defaultConfig, checks.sample.campaign);
    expect(ok.verdict).toBe("pass");
    expect(ok.findings.map((f) => f.code)).toEqual(["utm.ok"]);
  });

  it("r3 names the validator as the manifest names it and never asks to add it elsewhere", () => {
    const name = /jira:workflowValidator:[\s\S]*?name: '([^']+)'/.exec(read("manifest.yml"))![1];
    const r3 = plan.clips.find((c) => c.babak === "tahan")!;
    expect(r3.pilihan).toBe(true);
    expect(r3.buka).toContain(`«${name}»`);
    expect(r3.buka).toMatch(/Do not add the validator/);
  });
});

describe("delivered folder check", () => {
  it("passes a good folder and an optional clip skipped with its line", () => {
    expect(problems(folder())).toEqual([]);
    const two = plan.clips.filter((c) => !c.pilihan).map((c) => c.fail);
    const notes = [...two.map((f) => `${f} | 2026-12-20T03:00Z | shown`), "r3-held.mp4 | skipped | no workflow carries the validator"].join("\n");
    expect(problems(folder({ files: [...two, plan.catatan], notes }))).toEqual([]);
  });

  it("refuses a sound track, the wrong size, fps or length", () => {
    const withAudio: Probe = { ...video(), streams: [...video().streams!, { codec_type: "audio" }] };
    expect(problems(folder({ probes: { "r1-load-sample.mp4": withAudio } })).join()).toMatch(/one video stream and no sound/);
    expect(problems(folder({ probes: { "r1-load-sample.mp4": video({ width: 1280, height: 720 }) } })).join()).toMatch(/1280 × 720/);
    expect(problems(folder({ probes: { "r1-load-sample.mp4": video({ avg_frame_rate: "15/1" }) } })).join()).toMatch(/15\.00 fps/);
    expect(problems(folder({ probes: { "r1-load-sample.mp4": video({}, "3.0") } })).join()).toMatch(/3\.0 s, needs 8–25 s/);
  });

  it("refuses a total outside the film's range", () => {
    const long = Object.fromEntries(plan.clips.map((c) => [c.fail, video({}, String(c.saat.max))]));
    expect(problems(folder({ probes: long })).join()).toMatch(/all clips: .* needs 20–60 s/);
  });

  it("refuses a missing required clip, a stray clip, and fewer than two clips", () => {
    const p = problems(folder({ files: ["r1-load-sample.mp4", "extra.mp4", plan.catatan], notes: "r1-load-sample.mp4 | t | x" })).join("\n");
    expect(p).toMatch(/r2-fix-recheck\.mp4: missing/);
    expect(p).toMatch(/extra\.mp4: not in/);
    expect(p).toMatch(/only 1 clip/);
  });

  it("refuses notes with an e-mail address, a missing line, or a line for a file that is not there", () => {
    const clips = plan.clips.map((c) => c.fail);
    const email = clips.map((f) => `${f} | t | shown`).join("\n") + " by someone@example.org";
    expect(problems(folder({ notes: email })).join()).toMatch(/e-mail address/);
    expect(problems(folder({ notes: clips.slice(0, 2).map((f) => `${f} | t | x`).join("\n") })).join()).toMatch(/0 line\(s\) for r3-held\.mp4/);
    const two = clips.slice(0, 2);
    expect(problems(folder({ files: [...two, plan.catatan], notes: clips.map((f) => `${f} | t | x`).join("\n") })).join()).toMatch(/r3-held\.mp4 has a line but no file/);
    expect(problems(folder({ files: clips })).join()).toMatch(/catatan\.txt: missing/);
  });
});
