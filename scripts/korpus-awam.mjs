// JG9: the engine on the home pages of popular public sites, aggregates only. A second list next to the house corpus (J6a,
// scripts/korpus.mjs), wired into the same command:
//   node scripts/korpus.mjs --sample <list.csv>   draw the seeded sample from the public list into sample.json
//   node scripts/korpus.mjs --run-awam <list.csv> one engine run per sampled page not yet in results.json (network)
//   node scripts/korpus.mjs --write               rewrite both blocks in docs/TEST-RESULTS.md
// The list file is never committed: sample.json keeps its source, snapshot date and sha256, the seed and the ranks, so the
// sample can be redrawn from the same snapshot. results.json keeps the rank and sha256 of each URL, never a host, URL, title
// or page text. Before the engine runs, the site's robots.txt is read once; a site that closes `/` to our user agent (or `*`)
// is not fetched, and the engine reuses that same robots.txt response instead of asking a second time.
import { createHash } from "node:crypto";

export const SAMPLE = "docs/bukti/korpus-awam/sample.json";
export const PUBLIC_RESULTS = "docs/bukti/korpus-awam/results.json";
export const PUBLIC_START = "<!-- korpus-awam:start (scripts/korpus.mjs --write; do not edit by hand) -->";
export const PUBLIC_END = "<!-- korpus-awam:end -->";

export const median = (xs) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

export const sha256 = (s) => createHash("sha256").update(s).digest("hex");

/** Seeded permutation of 1..maxRank (mulberry32 + Fisher-Yates); the first n are the sample, so a larger n extends it. */
export function sampleRanks(seed, n, maxRank) {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const all = Array.from({ length: maxRank }, (_, i) => i + 1);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, n);
}

/** rank → domain from the list CSV (header names the GlobalRank and Domain columns). */
export function listDomains(csv, maxRank) {
  const lines = csv.split(/\r?\n/);
  const head = lines[0].split(",");
  const rankAt = head.indexOf("GlobalRank");
  const domainAt = head.indexOf("Domain");
  if (rankAt < 0 || domainAt < 0) throw new Error("list CSV has no GlobalRank / Domain column");
  const out = new Map();
  for (const line of lines.slice(1)) {
    const cols = line.split(",");
    const rank = Number(cols[rankAt]);
    if (rank >= 1 && rank <= maxRank) out.set(rank, cols[domainAt].trim().toLowerCase());
  }
  return out;
}

export const pageUrl = (domain) => `https://${domain}/`;

const LINK_ONLY = ["utm"];
export const pageVerdict = (results) => {
  const v = results.filter((x) => !LINK_ONLY.includes(x.id)).map((x) => x.verdict);
  return v.includes("fail") ? "fail" : v.includes("warn") ? "warn" : "pass";
};

/** Fetcher that keeps the robots.txt answers it saw during the pre-check and hands the same bytes to the engine. */
export function memoFetcher(fetcher, readCapped, max) {
  const seen = new Map();
  let recording = true;
  const replay = (hit) => ({ status: hit.status, headers: hit.headers, body: new Blob([hit.bytes]).stream() });
  const wrapped = async (req) => {
    const hit = seen.get(req.url);
    if (hit) return replay(hit);
    const res = await fetcher(req);
    if (!recording) return res;
    const { bytes } = await readCapped(res.body, max + 1);
    const kept = { status: res.status, headers: res.headers, bytes };
    seen.set(req.url, kept);
    return replay(kept);
  };
  wrapped.stopRecording = () => (recording = false);
  return wrapped;
}

/** robots.txt of the site before anything else (RFC 9309: 4xx = no rules, 5xx or no answer = full disallow). */
export async function robotsGate(url, e, o) {
  const robotsUrl = new URL("/robots.txt", url).href;
  const got = await e.fetchChain(robotsUrl, { ...o, deadline: new e.Deadline(o.cfg.fetch.timeoutMs.value), maxBytes: o.cfg.robots.maxBytes.value, accept: "text/plain", truncate: true });
  if (!got.ok || got.status >= 500) return "robots-unreachable";
  if (got.status >= 400) return null;
  const groups = e.parseRobots(new TextDecoder().decode(got.body));
  return e.robotsAllows(groups, o.cfg.fetch.userAgent, "/").allowed ? null : "robots-disallow";
}

/** One page: robots gate, then exactly one engine run. Returns the results.json entry (no host, URL or page text). */
export async function checkPublic(rank, domain, e, base) {
  const url = pageUrl(domain);
  const fetcher = memoFetcher(base.fetcher, e.readCapped, base.cfg.robots.maxBytes.value);
  const entry = { rank, urlSha256: sha256(url) };
  const skipped = await robotsGate(url, e, { fetcher, cfg: base.cfg, resolve: base.resolve });
  if (skipped) return { ...entry, answered: false, skipped, verdict: null, results: [] };
  fetcher.stopRecording();
  const r = await e.checkUrl(url, { fetcher, resolve: base.resolve, config: base.cfg });
  const results = r.results.map((x) => ({ id: x.id, verdict: x.verdict, reason: x.reason }));
  return { ...entry, answered: r.complete === true, skipped: null, verdict: pageVerdict(results), hops: Math.max(0, r.chain.length - 1), ms: r.elapsedMs, results };
}

/** Run `todo` ([rank, domain] pairs) with at most `limit` pages in flight. */
export async function runPool(todo, limit, one, log = () => {}) {
  const out = [];
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const [rank, domain] = todo[next++];
      const row = await one(rank, domain).catch((err) => ({ rank, urlSha256: sha256(pageUrl(domain)), answered: false, skipped: null, verdict: null, error: String(err?.name ?? "error"), results: [] }));
      out.push(row);
      log(row);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return out.sort((a, b) => a.rank - b.rank);
}

const pct = (n, d) => (d ? `${Math.round((100 * n) / d)}%` : "0%");

export function aggregatePublic(data) {
  const pages = data.pages;
  const answered = pages.filter((p) => p.answered);
  const ids = [];
  for (const p of answered) for (const x of p.results) if (!ids.includes(x.id)) ids.push(x.id);
  const perCheck = ids.map((id) => {
    const c = { id, pass: 0, warn: 0, fail: 0 };
    for (const p of answered) {
      const x = p.results.find((y) => y.id === id);
      if (x) c[x.verdict]++;
    }
    return c;
  });
  const times = answered.map((p) => p.ms);
  return {
    tried: pages.length,
    answered: answered.length,
    robotsDisallow: pages.filter((p) => p.skipped === "robots-disallow").length,
    robotsUnreachable: pages.filter((p) => p.skipped === "robots-unreachable").length,
    noAnswer: pages.filter((p) => !p.answered && !p.skipped).length,
    failing: answered.filter((p) => p.verdict === "fail").length,
    warnOnly: answered.filter((p) => p.verdict === "warn").length,
    redirected: answered.filter((p) => p.hops > 0).length,
    perCheck,
    medianMs: median(times),
    maxMs: times.length ? Math.max(...times) : 0,
  };
}

const sec = (ms) => (ms / 1000).toFixed(1);

/** The sentence README, JUDGES and the About text quote: home pages of popular public sites, never «campaign pages». */
export function publicImpact(a, en) {
  const top = a.perCheck.filter((c) => c.fail && !LINK_ONLY.includes(c.id)).sort((x, y) => y.fail - x.fail).slice(0, 2);
  const what = top.map((c) => `${en[`check.${c.id}`] ?? c.id} (${c.fail})`).join(" and ");
  return `On the home pages of ${a.answered} popular public sites, Linkproof found at least one failing check on ${a.failing} (${pct(a.failing, a.answered)}), most often ${what}.`;
}

export function renderPublic(data, sample, en) {
  const a = aggregatePublic(data);
  const name = (id) => en[`check.${id}`] ?? id;
  return [
    PUBLIC_START,
    `Run ${data.ranAt.slice(0, 10)} with the same engine the app runs (Node fetcher, same guards and limits): the home pages (\`https://<domain>/\`)`,
    `of ${a.tried} sites drawn with seed ${sample.seed} from ranks 1–${sample.maxRank} of the ${sample.source.name} snapshot of ${sample.snapshot}`,
    `(sha256 \`${sample.csvSha256.slice(0, 16)}…\`). ${sample.source.attribution}`,
    `One engine run per page, at most ${sample.concurrency} at a time, no retries, no crawling; the site's robots.txt was read first and`,
    "a site closing `/` to our user agent was not fetched. Raw results (rank + sha256 of the URL only, no host names) in",
    `\`${PUBLIC_RESULTS}\`; the sample in \`${SAMPLE}\`.`,
    "",
    `Tried **${a.tried}**: answered **${a.answered}**, skipped by robots.txt ${a.robotsDisallow}, robots.txt unreachable ${a.robotsUnreachable}, page gave no usable answer ${a.noAnswer}.`,
    "",
    "| Check (answered pages) | Pass | Warning | Fail |",
    "|---|---|---|---|",
    ...a.perCheck.map((c) => `| ${name(c.id)}${LINK_ONLY.includes(c.id) ? " (link only, not counted)" : ""} | ${c.pass} | ${c.warn} | ${c.fail} |`),
    "",
    `Answered pages (UTM left out): **${a.failing} (${pct(a.failing, a.answered)}) with at least one failing check**, ${a.warnOnly} more with a warning only; ${a.redirected} of ${a.answered} redirect.`,
    `Time per page: median ${sec(a.medianMs)} s, slowest ${sec(a.maxMs)} s.`,
    "",
    `Summary sentence (README, judge guide, About): ${publicImpact(a, en)}`,
    PUBLIC_END,
  ].join("\n");
}

export function applyPublic(doc, block) {
  const s = doc.indexOf(PUBLIC_START);
  const e = doc.indexOf(PUBLIC_END);
  if (s < 0 || e < s) throw new Error("TEST-RESULTS has no korpus-awam block");
  return doc.slice(0, s) + block + doc.slice(e + PUBLIC_END.length);
}
