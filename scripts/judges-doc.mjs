#!/usr/bin/env node
// Writes the «Numbers you should see» block of docs/JUDGES.md from the golden reports tests/golden/<id>.json (the exact engine
// output for the five demo pages, tests/engine-demo.test.ts) + config/checks.json `sample.urls` + locales/en.json.
// One source: tests/judges-doc.test.ts fails when the block is stale, and checks the same numbers come out of the panel's
// own «Load sample» + check path.
//   node scripts/judges-doc.mjs           print the block
//   node scripts/judges-doc.mjs --write   replace the block in docs/JUDGES.md
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const json = (p) => JSON.parse(readFileSync(root(p), "utf8"));
export const START = "<!-- numbers:start (scripts/judges-doc.mjs --write; do not edit by hand) -->";
export const END = "<!-- numbers:end -->";

/** Demo page id from a sample link: https://…/demo/<id>?… */
const pageId = (url) => new URL(url).pathname.split("/").pop();

/** Public demo page of a sample link, without its query: https://<host>/demo/<id> (judges can open it outside Jira). */
const demoLink = (url) => {
  const u = new URL(url);
  return u.origin + u.pathname;
};

/** One row per sample link, from a report: overall verdict, checks passed, and the checks that did not pass. */
export function rowsFrom(reports) {
  return reports.map((r) => ({
    page: pageId(r.input),
    link: demoLink(r.input),
    verdict: r.verdict,
    passed: r.results.filter((x) => x.verdict === "pass").length,
    total: r.results.length,
    problems: r.results.filter((x) => x.verdict !== "pass").map((x) => ({ check: x.id, verdict: x.verdict })),
  }));
}

export function goldenRows() {
  return rowsFrom(json("config/checks.json").sample.urls.map((u) => json(`tests/golden/${pageId(u)}.json`)));
}

/** Work item totals after «Load sample» and «Create fix tasks»: one sub-task per failing check. */
export function totals(rows) {
  const failing = rows.filter((r) => r.verdict === "fail").length;
  const tasks = rows.reduce((n, r) => n + r.problems.filter((p) => p.verdict === "fail").length, 0);
  const status = failing ? "fail" : rows.some((r) => r.verdict === "warn") ? "warn" : "pass";
  return { links: rows.length, failing, tasks, status };
}

export function render(rows = goldenRows()) {
  const en = json("locales/en.json");
  const verdict = (v) => en[`verdict.${v}`] ?? v;
  const t = totals(rows);
  return [
    START,
    "| Sample link (demo page) | Result | Checks passed | What it catches |",
    "|---|---|---|---|",
    ...rows.map((r) => {
      const caught = r.problems.length ? r.problems.map((p) => `${en[`check.${p.check}`]} (${verdict(p.verdict)})`).join("; ") : "—";
      return `| [${r.link.replace(/^https:\/\//, "")}](${r.link}) | ${verdict(r.verdict)} | ${r.passed} of ${r.total} | ${caught} |`;
    }),
    "",
    `Work item after the checks: **${en[`status.${t.status}`]}**, ${t.links} of ${t.links} links checked, ${t.failing} failing.`,
    `«Create fix tasks» offers **${t.tasks}** sub-tasks, one per failing check; asking again creates none.`,
    `Your own link: answered within ${json("config/checks.json").fetch.timeoutMs.value / 1000} s (default limit, configurable), or a clear error.`,
    END,
  ].join("\n");
}

export function apply(doc, block = render()) {
  const a = doc.indexOf(START);
  const b = doc.indexOf(END);
  if (a < 0 || b < a) throw new Error("docs/JUDGES.md has no numbers block");
  return doc.slice(0, a) + block + doc.slice(b + END.length);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes("--write")) writeFileSync(root("docs/JUDGES.md"), apply(readFileSync(root("docs/JUDGES.md"), "utf8")));
  else process.stdout.write(render() + "\n");
}
