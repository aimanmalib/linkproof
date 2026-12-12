// docs/JUDGES.md «Numbers you should see» (L6): generated from the golden reports (one source), never stale, and equal to what
// the panel's own path gives — «Load sample», check every link (with the campaign name the sample sets), «Create fix tasks».
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { sample } from "../src/core/app-config";
import { createFixTasks } from "../src/core/fix-tasks";
import { checkLink } from "../src/core/handlers";
import { loadSample } from "../src/core/sample";
import { END, goldenRows, render, rowsFrom, START, totals } from "../scripts/judges-doc.mjs";
import { ctx, demoDeps } from "./helpers/fake-forge";

const doc = readFileSync(path.resolve(__dirname, "..", "docs", "JUDGES.md"), "utf8");

describe("JUDGES.md", () => {
  it("opens with the site requirement", () => {
    expect(doc.split("\n")[0]).toMatch(/^\*\*Site needed: Jira only\. Rovo is optional/);
  });

  it("carries the generated numbers block (run node scripts/judges-doc.mjs --write)", () => {
    expect(doc.slice(doc.indexOf(START), doc.indexOf(END) + END.length)).toBe(render());
  });

  it("numbers = the panel's Load sample + checks + fix tasks on the demo pages", async () => {
    const d = demoDeps();
    await loadSample(d, ctx);
    const reports = [];
    let status = "";
    for (const url of sample.urls) {
      const a = await checkLink(d, ctx, { url });
      if (!a.ok) throw new Error(a.error);
      reports.push(a.result.report);
      status = a.status.status;
    }
    const rows = rowsFrom(reports);
    expect(rows).toEqual(goldenRows());
    const want = totals(rows);
    expect(status).toBe(want.status);
    const made = await createFixTasks(d, ctx, { confirm: true });
    expect(made.ok && made.created).toHaveLength(want.tasks);
    expect(await createFixTasks(d, ctx, { confirm: true })).toMatchObject({ ok: true, created: [] });
  });

  it("links every row to its public demo page from sample.urls", () => {
    for (const url of sample.urls) {
      const u = new URL(url);
      expect(doc).toContain(`](${u.origin}${u.pathname})`);
    }
  });

  it("covers a pass and each kind of failure", () => {
    const rows = goldenRows();
    expect(rows.filter((r) => r.verdict === "pass")).toHaveLength(1);
    expect(new Set(rows.flatMap((r) => r.problems.map((p) => p.check))).size).toBe(rows.length - 1);
  });
});

describe("JUDGES.md optional validator section (R2b)", () => {
  const manifest = parse(readFileSync(path.resolve(__dirname, "..", "manifest.yml"), "utf8"));
  const validators: { name: string; projectTypes?: string[] }[] = manifest.modules["jira:workflowValidator"] ?? [];
  const section = doc.split("## Optional: hold the launch transition")[1]?.split("\n## ")[0] ?? "";

  it("exists and names the validator exactly as the manifest does", () => {
    expect(validators).toHaveLength(1);
    expect(section).toContain(`**${validators[0]!.name}**`);
  });

  it("mentions team-managed projects only when the module declares them", () => {
    expect(section.includes("team-managed")).toBe((validators[0]!.projectTypes ?? []).includes("team-managed"));
  });
});
