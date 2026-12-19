#!/usr/bin/env node
// J6a: the engine on real pages. Runs engine/ (bundled in memory, the same code the Jira app runs) with a plain Node fetcher
// over the house corpus docs/bukti/korpus/urls.txt, keeps one result per URL in docs/bukti/korpus/results.json, and writes
// the aggregate block of docs/TEST-RESULTS.md from that JSON. tests/korpus-doc.test.ts fails when the block is stale.
//   node scripts/korpus.mjs --run     check every URL now (network) and rewrite results.json
//   node scripts/korpus.mjs --write   rewrite the block in docs/TEST-RESULTS.md from results.json
//   node scripts/korpus.mjs           print the block
// UTM is a property of the link a marketer writes, not of the page; the corpus links are bare page addresses, so the
// page totals leave the `utm` check out and say so.
import { build } from "esbuild";
import { lookup } from "node:dns/promises";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { applyPublic, listDomains, median, PUBLIC_RESULTS, renderPublic, runPool, SAMPLE, sampleRanks, sha256, checkPublic } from "./korpus-awam.mjs";

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const json = (p) => JSON.parse(readFileSync(root(p), "utf8"));
export const URLS = "docs/bukti/korpus/urls.txt";
export const RESULTS = "docs/bukti/korpus/results.json";
export const DOC = "docs/TEST-RESULTS.md";
export const START = "<!-- korpus:start (scripts/korpus.mjs --write; do not edit by hand) -->";
export const END = "<!-- korpus:end -->";
/** Checks about the link text itself, not the page (left out of page totals). */
export const LINK_ONLY = ["utm"];

export function corpusUrls(text = readFileSync(root(URLS), "utf8")) {
  return text.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
}

/** What results.json keeps of one engine report: enough to recount, no page text. */
export function slim(r) {
  return {
    url: r.input,
    finalUrl: r.finalUrl ?? null,
    hops: Math.max(0, r.chain.length - 1),
    verdict: r.verdict,
    complete: r.complete,
    elapsedMs: r.elapsedMs,
    results: r.results.map((x) => ({ id: x.id, verdict: x.verdict, reason: x.reason })),
  };
}

export function aggregate(data) {
  const checks = json("config/checks.json");
  const ids = [];
  for (const r of data.reports) for (const x of r.results) if (!ids.includes(x.id)) ids.push(x.id);
  const perCheck = ids.map((id) => {
    const c = { id, pass: 0, warn: 0, fail: 0, notRun: 0 };
    for (const r of data.reports) {
      const x = r.results.find((y) => y.id === id);
      if (x) c[x.verdict]++;
      else c.notRun++;
    }
    return c;
  });
  const pageVerdict = (r) => {
    const v = r.results.filter((x) => !LINK_ONLY.includes(x.id)).map((x) => x.verdict);
    return v.includes("fail") ? "fail" : v.includes("warn") ? "warn" : "pass";
  };
  const times = data.reports.map((r) => r.elapsedMs);
  return {
    ranAt: data.ranAt,
    links: data.reports.length,
    redirected: data.reports.filter((r) => r.hops > 0).length,
    pages: data.reports.reduce((n, r) => ({ ...n, [pageVerdict(r)]: n[pageVerdict(r)] + 1 }), { pass: 0, warn: 0, fail: 0 }),
    perCheck,
    medianMs: median(times),
    maxMs: Math.max(...times),
    limitMs: checks.fetch.timeoutMs.value,
    rows: data.reports.map((r) => ({
      url: r.url,
      hops: r.hops,
      page: pageVerdict(r),
      problems: r.results.filter((x) => x.verdict !== "pass" && !LINK_ONLY.includes(x.id)).map((x) => ({ id: x.id, verdict: x.verdict })),
      ms: r.elapsedMs,
    })),
  };
}

const sec = (ms) => (ms / 1000).toFixed(1);

/** One sentence with the measured numbers, for README (J5) and the Devpost About text (J7): the failing checks by count. */
export function impact(a, en = json("locales/en.json")) {
  const fails = a.perCheck.filter((c) => c.fail && !LINK_ONLY.includes(c.id)).sort((x, y) => y.fail - x.fail);
  const what = fails.map((c) => `${c.fail} × ${en[`check.${c.id}`] ?? c.id}`).join(", ");
  const warn = a.pages.warn ? `, ${a.pages.warn} more with a warning` : "";
  return (
    `On ${a.links} live public pages we own, Linkproof flagged ${a.pages.fail} with a failing check${warn}` +
    (what ? ` (${what})` : "") +
    `; each page was answered in at most ${sec(a.maxMs)} s (median ${sec(a.medianMs)} s, limit ${sec(a.limitMs)} s).`
  );
}

export function render(data = json(RESULTS)) {
  const en = json("locales/en.json");
  const a = aggregate(data);
  const name = (id) => en[`check.${id}`] ?? id;
  const verdict = (v) => en[`verdict.${v}`] ?? v;
  return [
    START,
    `Run ${a.ranAt.slice(0, 10)} with the same engine the app runs (Node fetcher, same guards and limits), ${a.links} links from`,
    `\`${URLS}\`; raw results in \`${RESULTS}\`.`,
    "",
    "| Check | Pass | Warning | Fail | Not run |",
    "|---|---|---|---|---|",
    ...a.perCheck.map((c) => `| ${name(c.id)}${LINK_ONLY.includes(c.id) ? " (link only, not counted)" : ""} | ${c.pass} | ${c.warn} | ${c.fail} | ${c.notRun} |`),
    "",
    `Pages (UTM left out): **${a.pages.pass} pass, ${a.pages.warn} warning, ${a.pages.fail} fail**; ${a.redirected} of ${a.links} links redirect.`,
    `Time per link: median ${sec(a.medianMs)} s, slowest ${sec(a.maxMs)} s (limit ${sec(a.limitMs)} s).`,
    "",
    "| Link | Page result | Not passing | Time |",
    "|---|---|---|---|",
    ...a.rows.map((r) => {
      const not = r.problems.length ? r.problems.map((p) => `${name(p.id)} (${verdict(p.verdict)})`).join("; ") : "—";
      return `| \`${r.url}\`${r.hops ? ` (${r.hops} redirect${r.hops > 1 ? "s" : ""})` : ""} | ${verdict(r.page)} | ${not} | ${sec(r.ms)} s |`;
    }),
    "",
    `Summary sentence (README, About): ${impact(a, en)}`,
    END,
  ].join("\n");
}

export function apply(doc, block = render()) {
  const s = doc.indexOf(START);
  const e = doc.indexOf(END);
  if (s < 0 || e < s) throw new Error(`${DOC} has no korpus block`);
  return doc.slice(0, s) + block + doc.slice(e + END.length);
}

/** Node fetcher in the engine's shape: no redirect following (the engine re-admits every hop), body as an async stream. */
export const nodeFetcher = (fetchImpl = fetch) => async ({ url, headers, signal }) => {
  const res = await fetchImpl(url, { method: "GET", headers, redirect: "manual", signal });
  return { status: res.status, headers: res.headers, body: res.body };
};
export const nodeResolver = async (host) => (await lookup(host, { all: true })).map((a) => a.address);

export async function engine() {
  const r = await build({ absWorkingDir: root("."), entryPoints: ["engine/index.ts"], bundle: true, write: false, platform: "neutral", format: "esm", logLevel: "warning" });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString("base64")}`);
}

async function run() {
  const { checkUrl } = await engine();
  const reports = [];
  for (const url of corpusUrls()) {
    const r = await checkUrl(url, { fetcher: nodeFetcher(), resolve: nodeResolver });
    reports.push(slim(r));
    process.stderr.write(`${r.verdict.padEnd(4)} ${String(r.elapsedMs).padStart(5)} ms ${url}\n`);
  }
  const data = { ranAt: new Date().toISOString(), runtime: `node ${process.version}`, reports };
  writeFileSync(root(RESULTS), JSON.stringify(data, null, 2) + "\n");
}

/** JG9 public list: both blocks of TEST-RESULTS come from this one command. */
export const renderPublicBlock = () => renderPublic(json(PUBLIC_RESULTS), json(SAMPLE), json("locales/en.json"));

function drawSample(csvPath) {
  const csv = readFileSync(csvPath, "utf8");
  const sample = json(SAMPLE);
  const domains = listDomains(csv, sample.maxRank);
  sample.csvSha256 = sha256(csv);
  sample.ranks = sampleRanks(sample.seed, sample.n, sample.maxRank).filter((r) => domains.has(r));
  writeFileSync(root(SAMPLE), JSON.stringify(sample, null, 2) + "\n");
}

async function runPublic(csvPath) {
  const csv = readFileSync(csvPath, "utf8");
  const sample = json(SAMPLE);
  if (sha256(csv) !== sample.csvSha256) throw new Error("list CSV is not the snapshot sample.json was drawn from");
  const domains = listDomains(csv, sample.maxRank);
  let prev = { pages: [] };
  try { prev = json(PUBLIC_RESULTS); } catch { /* first run */ }
  const done = new Set(prev.pages.map((p) => p.rank));
  const todo = sample.ranks.filter((r) => !done.has(r)).map((r) => [r, domains.get(r)]);
  const e = await engine();
  const base = { fetcher: nodeFetcher(), resolve: nodeResolver, cfg: e.defaultConfig };
  const rows = await runPool(todo, sample.concurrency, (rank, domain) => checkPublic(rank, domain, e, base), (p) =>
    process.stderr.write(`${String(p.rank).padStart(5)} ${p.answered ? p.verdict : p.skipped ?? p.error ?? "no answer"}\n`));
  const pages = [...prev.pages, ...rows].sort((a, b) => a.rank - b.rank);
  const data = { ranAt: prev.ranAt ?? new Date().toISOString(), runtime: `node ${process.version}`, csvSha256: sample.csvSha256, pages };
  writeFileSync(root(PUBLIC_RESULTS), JSON.stringify(data, null, 1) + "\n");
}

const arg = (flag) => process.argv[process.argv.indexOf(flag) + 1];
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes("--sample")) drawSample(arg("--sample"));
  if (process.argv.includes("--run-awam")) await runPublic(arg("--run-awam"));
  if (process.argv.includes("--run")) await run();
  if (process.argv.includes("--write")) writeFileSync(root(DOC), applyPublic(apply(readFileSync(root(DOC), "utf8")), renderPublicBlock()));
  else if (!["--run", "--sample", "--run-awam"].some((f) => process.argv.includes(f))) process.stdout.write(render() + "\n\n" + renderPublicBlock() + "\n");
}
