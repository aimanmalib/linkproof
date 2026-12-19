// JG11a: the recording plan (video/clips.json → video/CLIPS.md) and the folder check of scripts/semak-rakaman.mjs.
// ffprobe is passed in, so this runs without ffmpeg.
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { defaultConfig } from "../engine/config";
import { checkUtm } from "../engine/utm";
import {
  clipsMd, cutArgs, cutLength, cutProblems, cutSize, folderProblems, planProblems, sceneWindows, type FolderIo, type Plan, type Probe,
} from "../scripts/semak-rakaman.mjs";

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

describe("cuts into the film (JG11b)", () => {
  const tmpl = read("video/index.tmpl");
  const cuts = plan.clips.flatMap((c) => c.potong ?? []);
  const clone = (): Plan => JSON.parse(JSON.stringify(plan));

  it("places every cut as a root-level <video> at its scene, as long as the cut, with the stills it replaces gone", () => {
    expect(cutProblems(plan, tmpl)).toEqual([]);
    expect(plan.clips.filter((c) => c.potong?.length).length).toBeGreaterThanOrEqual(2);
    for (const c of plan.clips.filter((x) => !x.pilihan)) expect(c.potong?.length, c.fail).toBeGreaterThan(0);
  });

  it("ships each cut in video/assets (cut from the tracked recordings in docs/bukti/jg11b/rakaman)", () => {
    for (const p of cuts) {
      const f = fileURLToPath(new URL(`../video/${p.keluar}`, import.meta.url));
      expect(existsSync(f) && statSync(f).size > 10_000, p.keluar).toBe(true);
    }
    for (const c of plan.clips) expect(existsSync(fileURLToPath(new URL(`../docs/bukti/jg11b/rakaman/${c.fail}`, import.meta.url))), c.fail).toBe(true);
  });

  it("sizes and times a cut: held frames + kept parts, even pixel sizes", () => {
    const p = { keluar: "assets/x.mp4", kotak: [20, 100, 1180, 1040] as [number, number, number, number], lebar: 1060, tahan_mula: 1.2, bahagian: [[0, 4], [7.7, 8.8]] as [number, number][], tahan_akhir: 0.5 };
    expect(cutLength(p)).toBe(6.8);
    expect(cutSize(p)).toEqual([1060, 858]);
    const a = cutArgs("in.mp4", "out.mp4", p);
    const g = a[a.indexOf("-filter_complex") + 1]!;
    expect(g).toContain("trim=start=0:end=4");
    expect(g).toContain("trim=start=7.7:end=8.8");
    expect(g).toContain("concat=n=2:v=1:a=0");
    expect(g).toContain("crop=1160:940:20:100");
    expect(g).toContain("scale=1060:858");
    expect(g).toContain("start_duration=1.2");
    expect(g).toContain("stop_duration=0.5");
    expect(a).toContain("-an");
    expect(a[a.indexOf("-t") + 1]).toBe("6.8");
  });

  it("flags a cut whose <video> runs long, starts late, sits inside a scene, or whose still is still shown", () => {
    const r1 = plan.clips[0]!.potong![0]!;
    const long = tmpl.replace(/(id="v-r1"[^>]*data-duration=")[0-9.]+/, "$1" + (cutLength(r1) + 1));
    expect(cutProblems(plan, long).join("\n")).toMatch(/lasts .* the cut/);
    const late = tmpl.replace(/(id="v-r1"[^>]*data-start=")[0-9.]+/, "$1" + "20");
    expect(cutProblems(plan, late).join("\n")).toMatch(/starts at 20 s/);
    const v = tmpl.match(/ *<video id="v-r1"[^\n]*\n/)![0];
    const inside = tmpl.replace(v, "").replace('<div class="side n"><div class="t">{{t_panel}}', v + '<div class="side n"><div class="t">{{t_panel}}');
    expect(cutProblems(plan, inside).join("\n")).toMatch(/not inside one/);
    const still = tmpl.replace("{{t_panel}}</div>", '{{t_panel}}</div><img src="assets/p-kosong.png" alt="" />');
    expect(cutProblems(plan, still).join("\n")).toMatch(/still shows p-kosong\.png/);
  });

  it("flags a close-up whose CSS frame no longer matches its cut (box retightened, frame not)", () => {
    const flag = cuts.find((p) => p.keluar === "assets/r3-held-flag.mp4")!;
    const [w, h] = cutSize(flag);
    expect(tmpl).toContain(`width: ${w}px; height: ${h}px`);
    const stretched = tmpl.replace(`width: ${w}px; height: ${h}px`, `width: ${w}px; height: ${h + 18}px`);
    expect(cutProblems(plan, stretched).join("\n")).toMatch(/r3-held-flag\.mp4: #v-r3f is .* \(stretched\)/);
  });

  it("crops the flag close-up inside Jira's flag card, so no page text frames it (JG11b review)", () => {
    // card interior measured on r3-held.mp4 at 9.5 / 11 / 13.3 s: x 60–559, y 813–1019 (1 px border outside)
    const [l, t, r, b] = cuts.find((p) => p.keluar === "assets/r3-held-flag.mp4")!.kotak;
    expect(l).toBeGreaterThanOrEqual(60);
    expect(t).toBeGreaterThanOrEqual(813);
    expect(r).toBeLessThanOrEqual(559);
    expect(b).toBeLessThanOrEqual(1019);
    expect((r - l) * (b - t)).toBeGreaterThan(0.95 * 499 * 206);
  });

  it("flags a box outside the recording and parts out of order", () => {
    const bad = clone();
    bad.clips[1]!.potong![0]!.kotak = [0, 0, 2000, 1080];
    bad.clips[1]!.potong![0]!.bahagian = [[5, 6], [4, 7]];
    const out = cutProblems(bad, tmpl).join("\n");
    expect(out).toMatch(/box outside the recording/);
    expect(out).toMatch(/part 4–7 s out of order/);
  });
});
