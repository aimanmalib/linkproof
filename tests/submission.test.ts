// J7: docs/SUBMISSION.md is pasted field by field into the submission form. Field limits (PRD §9), the pitch = the approved
// product sentence and not opening with «holds the launch» (RT-P11), About carries the measured corpus sentence word for word,
// the testing instructions open with the same site line as docs/JUDGES.md, every gallery image exists, no placeholders.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { aggregate, impact, RESULTS } from "../scripts/korpus.mjs";

const akar = path.resolve(__dirname, "..");
const read = (p: string) => readFileSync(path.join(akar, p), "utf8");

/** Body of a `## heading` field (up to the next `## ` heading outside the About markers), trimmed. */
export function field(md: string, heading: string): string {
  const flat = md.replace(/<!-- about:start -->[\s\S]*?<!-- about:end -->/, (m) => m.replace(/^## /gm, "### "));
  const start = flat.indexOf(`\n## ${heading}\n`);
  if (start < 0) throw new Error(`missing field: ${heading}`);
  const rest = flat.slice(start + heading.length + 5);
  const end = rest.search(/\n## /);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}

const PITCH =
  "Linkproof checks your campaign link from the Jira work item: the preview card people will see, the noindex you forgot, and the UTM typo, before launch.";

describe("submission text (J7)", () => {
  const md = read("docs/SUBMISSION.md");

  it("project name is the PRD name and fits 60 characters", () => {
    const name = field(md, "Project name");
    expect(name).toBe("Linkproof: launch checks for campaign links in Jira");
    expect(name.length).toBeLessThanOrEqual(60);
  });

  it("elevator pitch is the product sentence, ≤ 200 characters, not opening with «holds the launch»", () => {
    const pitch = field(md, "Elevator pitch");
    expect(pitch).toBe(PITCH);
    expect(pitch.length).toBeLessThanOrEqual(200);
    expect(pitch.toLowerCase()).not.toMatch(/^\W*(linkproof\s+)?holds the launch/);
  });

  it("About has every Devpost section plus Limits, and the measured corpus sentence", () => {
    const about = md.slice(md.indexOf("<!-- about:start -->"), md.indexOf("<!-- about:end -->"));
    for (const h of ["Inspiration", "What it does", "How we built it", "Challenges we ran into",
      "Accomplishments that we're proud of", "What we learned", "What's next", "Limits"]) {
      expect(about).toContain(`\n## ${h}\n`);
    }
    expect(about).toContain(impact(aggregate(JSON.parse(read(RESULTS)))));
  });

  it("built with: the PRD tags, ≤ 25", () => {
    const tags = field(md, "Built with").split(",").map((t) => t.trim());
    expect(tags).toEqual(["atlassian-forge", "jira", "rovo", "custom-ui", "typescript", "react"]);
    expect(tags.length).toBeLessThanOrEqual(25);
  });

  it("testing instructions open with the site requirement line of docs/JUDGES.md", () => {
    const first = field(md, "Testing instructions").split("\n")[0];
    const judges = (read("docs/JUDGES.md").split("\n")[0] ?? "").replace(/\*\*/g, "");
    expect(first).toBe(judges);
  });

  it("App ID is the app judges install (manifest.yml)", () => {
    const id = read("manifest.yml").match(/^\s*id:\s*(ari:cloud:ecosystem::app\/[0-9a-f-]+)/m)?.[1];
    expect(id).toBeTruthy();
    expect(field(md, "App ID")).toBe(id);
  });

  it("site install link = Sharing link of the same app (kit.config.json install, D69)", () => {
    const uuid = read("manifest.yml").match(/^\s*id:\s*ari:cloud:ecosystem::app\/([0-9a-f-]+)/m)?.[1];
    const install = (JSON.parse(read("site/kit.config.json")) as { install: string }).install;
    expect(install, "install link set once the Sharing step is done").toBeTruthy();
    const u = new URL(install);
    expect(u.protocol).toBe("https:");
    expect(u.hostname).toBe("developer.atlassian.com");
    expect(u.pathname).toBe(`/console/install/${uuid}`);
    expect(u.searchParams.get("signature")).toBeTruthy();
    expect(u.searchParams.get("product")).toBe("jira");
  });

  it("category, AI tools sentence and submitter defaults (PRD §1, §7 S1/S6, RT-P12)", () => {
    expect(field(md, "Category")).toBe("Apps for Business Teams");
    expect(field(md, "Which AI tools have you leveraged while working on this project?")).toBe(
      "Claude Code (code and tests). ElevenLabs (voice-over).",
    );
    const sub = field(md, "Submitter");
    expect(sub).toContain("Submitter Type: Individual");
    expect(sub).toContain("Country of residence: Malaysia");
  });

  it("voice-over clause only while the video has a synthetic voice (video/JANA.json)", () => {
    const jana = JSON.parse(read("video/JANA.json"));
    expect(jana.suara?.model ?? "").toMatch(/^eleven/);
  });

  it("every gallery image exists, 5 to 6 of them", () => {
    const files = [...field(md, "Image gallery").matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1] ?? "");
    expect(files.length).toBeGreaterThanOrEqual(5);
    expect(files.length).toBeLessThanOrEqual(6);
    expect(files.filter((f) => !existsSync(path.join(akar, f)))).toEqual([]);
  });

  it("no placeholders and no long dashes", () => {
    expect(md).not.toMatch(/<<|\bTBD\b|\bTODO\b|\[PEMILIK TULIS\]|lorem/i);
    expect(md).not.toMatch(/[—–]/);
  });
});
