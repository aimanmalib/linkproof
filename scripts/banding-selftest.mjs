#!/usr/bin/env node
// Compares the live `linkproof.selftest` lines (from `forge logs`, written by the dev web trigger `selftest`, D29, which checks
// config/checks.json `sample.urls`) with the golden reports tests/golden/<id>.json, which are the numbers docs/JUDGES.md shows. Gate G proof: the Forge runtime gives the
// same verdict and the same per-check result for every sample link as the engine tests and the judges' table.
//   npx forge logs -e development --since 15m > logs.txt; node scripts/banding-selftest.mjs logs.txt
// Exit 0 = every sample link matches; 1 = a link is missing or differs (each difference printed).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const json = (p) => JSON.parse(readFileSync(root(p), "utf8"));
const pageId = (url) => new URL(url).pathname.split("/").pop();

/** Selftest events from `forge logs` text; the last line for a URL wins (logs may hold earlier runs). */
export function selftestEvents(text) {
  const byUrl = new Map();
  for (const line of text.split("\n")) {
    const at = line.indexOf('{"event":"linkproof.selftest"');
    if (at < 0) continue;
    try {
      const e = JSON.parse(line.slice(at));
      if (e.url && e.checks) byUrl.set(e.url, e);
    } catch {
      // a line cut by the terminal is not evidence; skip it
    }
  }
  return byUrl;
}

/** Differences between live events and golden reports, one string each; empty = same numbers. */
export function compare(events, goldens) {
  const diffs = [];
  for (const g of goldens) {
    const e = events.get(g.input);
    const id = pageId(g.input);
    if (!e) {
      diffs.push(`${id}: no linkproof.selftest line`);
      continue;
    }
    if (e.verdict !== g.verdict) diffs.push(`${id}: verdict ${e.verdict}, expected ${g.verdict}`);
    for (const r of g.results) {
      if (e.checks[r.id] !== r.verdict) diffs.push(`${id}/${r.id}: ${e.checks[r.id] ?? "missing"}, expected ${r.verdict}`);
    }
  }
  return diffs;
}

export function goldenReports() {
  return json("config/checks.json").sample.urls.map((u) => json(`tests/golden/${pageId(u)}.json`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: banding-selftest.mjs <forge-logs.txt>");
    process.exit(2);
  }
  const goldens = goldenReports();
  const events = selftestEvents(readFileSync(file, "utf8"));
  const diffs = compare(events, goldens);
  for (const g of goldens) {
    const e = events.get(g.input);
    const passed = e ? Object.values(e.checks).filter((v) => v === "pass").length : 0;
    console.log(`${pageId(g.input).padEnd(15)} live ${e ? `${e.verdict} ${passed}/${Object.keys(e.checks).length}` : "—"}  golden ${g.verdict}`);
  }
  console.log(diffs.length ? diffs.join("\n") : `banding-selftest: ${goldens.length} of ${goldens.length} match the golden reports`);
  process.exit(diffs.length ? 1 : 0);
}
