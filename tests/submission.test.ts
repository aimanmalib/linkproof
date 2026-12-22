// J7: docs/SUBMISSION.md is pasted field by field into the submission form. Field limits (PRD §9), the pitch = the approved
// product sentence and not opening with «holds the launch» (RT-P11), About carries the measured corpus sentence word for word,
// the testing instructions open with the same site line as docs/JUDGES.md, every gallery image exists, no placeholders.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { aggregate, impact, LINK_ONLY, RESULTS } from "../scripts/korpus.mjs";
import { aggregatePublic, PUBLIC_RESULTS } from "../scripts/korpus-awam.mjs";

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

  // V4: the strongest measured numbers open the About text and close the accomplishments; both sentences are computed from the raw
  // run, so a changed number in either one (or in the data) is red.
  it("Inspiration and Accomplishments quote the public-page numbers from the raw run (V4)", () => {
    const a = aggregatePublic(JSON.parse(read(PUBLIC_RESULTS)));
    const about = md.slice(md.indexOf("<!-- about:start -->"), md.indexOf("<!-- about:end -->"));
    const part = (h: string) => (about.split(/^## /m).find((s) => s.startsWith(`${h}\n`)) ?? "").replace(/\s+/g, " ");
    const percent = Math.round((a.failing / a.answered) * 100);
    // UTM keys and campaign are properties of a campaign link, so a bare home page is not counted on them (same rule as the block).
    const counted = a.perCheck.filter((c) => !LINK_ONLY.includes(c.id)).sort((x, y) => y.fail - x.fail);
    expect(counted[0]?.id).toBe("og-image");
    expect(part("Inspiration")).toContain(
      `I ran these checks on the home pages of ${a.answered} popular public sites. ${a.failing} of them, ${percent}%, failed at least one, most often the preview image.`,
    );
    expect(part("Accomplishments that we're proud of")).toContain(
      `Measured on real pages, not only the demo ones: ${a.failing} of ${a.answered} popular home pages failed at least one check.`,
    );
  });

  // JG7l: the form has no write-up field, so the chosen bonus write-up and a criteria map close About. One bonus heading,
  // equal to the choice in «Bonus prize»; the five official criteria; links that answer without a login while the repo is private.
  it("About ends with the chosen bonus write-up and the five-criteria map, ≤ 1500 words (JG7l)", () => {
    const about = md.slice(md.indexOf("<!-- about:start -->"), md.indexOf("<!-- about:end -->"));
    const bonus = [...about.matchAll(/^## (Best app with Atlassian MCP|Best Marketplace published app)$/gm)].map((m) => m[1]);
    expect(bonus).toHaveLength(1);
    expect(field(md, "Bonus prize")).toMatch(new RegExp(`^Chosen: \\*\\*${bonus[0]}\\*\\*\\.`));
    const mapAt = about.indexOf("\n## For judges: criteria and evidence\n");
    expect(mapAt).toBeGreaterThan(about.indexOf(`\n## ${bonus[0]}\n`));
    const map = about.slice(mapAt);
    const names = [...map.matchAll(/^- \*\*([^*]+):\*\*/gm)].map((m) => m[1]);
    expect(names).toEqual(["Technological Implementation", "Design", "Potential Impact", "Innovation/Idea", "Presentation"]);
    const tail = about.slice(about.indexOf(`\n## ${bonus[0]}\n`));
    const links = [...tail.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((m) => new URL(m[1] ?? "").hostname);
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((h) => h !== "linkproof.sasateguh.com")).toEqual([]);
    const from = md.indexOf("\n## About the project\n");
    const words = md.slice(from, md.indexOf("\n## Built with\n", from)).split(/\s+/).filter(Boolean).length;
    expect(words).toBeLessThanOrEqual(1500);
  });

  // J7b: the bonus choice is final (rule applied Mon 21 Dec 12:00 MYT, no Marketplace ticket → MCP). One bonus per submission,
  // so no backup write-up and no other bonus name may remain anywhere in the file, and no submit-time row is left for it.
  it("one bonus prize in the whole file: MCP, no backup write-up, no submit-time row (J7b)", () => {
    expect(field(md, "Bonus prize")).toMatch(/^Chosen: \*\*Best app with Atlassian MCP\*\*\./);
    expect(md).not.toMatch(/Best Marketplace published app|Best Agents|\(backup\)|write-up below/i);
    expect(md).not.toMatch(/^### Bonus prize write-up/m);
    expect(field(md, "Filled at submit time")).not.toMatch(/Bonus/i);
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

  it("eligibility: four ticked boxes with the form wording, none unticked (JG3l, Cutoff D120)", () => {
    const body = field(md, "Eligibility checkboxes");
    const boxes = body.split("\n").filter((l) => /^- \[.\] /.test(l));
    expect(boxes.length).toBe(4);
    expect(boxes.every((l) => l.startsWith("- [x] "))).toBe(true);
    const need = ["age of majority", "eligible jurisdiction", "not employees, representatives nor agents", "Official Rules and the Devpost Terms of Service"];
    need.forEach((k, i) => expect(boxes[i]).toContain(k));
    expect(body.length).toBeLessThanOrEqual(1000);
  });

  it("no placeholders and no long dashes", () => {
    expect(md).not.toMatch(/<<|\bTBD\b|\bTODO\b|\[PEMILIK TULIS\]|lorem/i);
    expect(md).not.toMatch(/[—–]/);
  });

  // The form's Markdown keeps «## …» as raw text inside the list item above it when no blank line separates them.
  it("every heading has a blank line above it", () => {
    const lines = md.split("\n");
    expect(lines.filter((l, i) => i > 0 && /^#{1,6} /.test(l) && !/^(<!--.*-->)?$/.test((lines[i - 1] ?? "").trim()))).toEqual([]);
  });
});

// N8u: one uploaded video everywhere. docs/bukti/youtube.txt line 1 = the upload of the current render (its notes carry the
// sha256 prefix in video/JANA.json); the same youtu.be link is the Demo video field, the site's `video`, and the first link of
// both README header lines («▶︎ …, N s», N = the rendered length). No «Demo video URL» row left for submit time.
describe("demo video link (N8u)", () => {
  const md = read("docs/SUBMISSION.md");
  const yt = read("docs/bukti/youtube.txt").split("\n");
  const url = (yt[0] ?? "").trim();
  const jana = JSON.parse(read("video/JANA.json"));

  it("youtube.txt line 1 is a youtu.be link recorded for the current render", () => {
    expect(url).toMatch(/^https:\/\/youtu\.be\/[\w-]{11}$/);
    const notes = yt.slice(1).filter((l) => l.startsWith("#")).slice(0, 3).join("\n");
    expect(notes).toContain(String(jana.sha256_mp4).slice(0, 16));
  });

  it("SUBMISSION Demo video, site video and README headers carry that link", () => {
    expect(field(md, "Demo video")).toBe(url);
    expect(JSON.parse(read("site/kit.config.json")).video).toBe(url);
    const s = Math.round(jana.ukur.tempoh_video);
    for (const readme of ["README.md", "README.ms.md"]) {
      const head = read(readme).split("\n").slice(0, 25).join("\n");
      const first = head.match(/<br>\n<a href="([^"]+)"><b>▶︎ [^<,]+, (\d+) s<\/b><\/a>/);
      expect(first?.[1], readme).toBe(url);
      expect(Number(first?.[2]), readme).toBe(s);
    }
  });

  it("no submit-time row left for the video", () => {
    expect(field(md, "Filled at submit time")).not.toMatch(/Demo video/i);
  });
});
