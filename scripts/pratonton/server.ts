// Local preview of the work item panel and the project summary page (/summary/) without a Jira login (`npm run pratonton`, e2e in tests/e2e). It serves the BUILT
// panel (static/panel/build) with a stand-in for the Jira host bridge (bridge.js), and answers its resolver calls with the
// SAME handlers as the Forge resolver (src/core/definitions.ts). Storage and Jira are in memory; pages come from the
// site's own /demo/ sources (tests/helpers/demo-site.ts), so the preview needs no network. Unknown pages answer 404.
import { readFile } from "node:fs/promises";
import { createServer, type IncomingMessage } from "node:http";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { sample } from "../../src/core/app-config";
import { definitions, summaryDefinitions } from "../../src/core/definitions";
import type { Deps, ItemContext } from "../../src/core/ports";
import { demoRoutes } from "../../tests/helpers/demo-site";
import { fakeJira, memoryKv } from "../../tests/helpers/fake-forge";
import { fakeWeb } from "../../tests/helpers/fake-web";

const root = fileURLToPath(new URL("../../", import.meta.url));
const builds = { panel: path.join(root, "static/panel/build"), summary: path.join(root, "static/summary/build") };
const bridge = path.join(root, "scripts/pratonton/bridge.js");
const port = Number(process.env.PRATONTON_PORT ?? 4317);
const routes = demoRoutes();
const ITEM = { issueId: "10012", issueKey: "MKT-12" };
const PROJECT = { projectId: "10000", projectKey: "MKT" };
// Other work items of the same fictional project, so the summary page has more than one row group (demo/checked seeds).
const OTHERS = [
  { issueId: "10014", issueKey: "MKT-14", summary: "Spring kite festival landing page", links: [0, 4], checked: [0, 4] },
  { issueId: "10015", issueKey: "MKT-15", summary: "Partner newsletter, January", links: [2], checked: [] as number[] },
];

let deps: Deps;
const ctx = (locale = "en_US"): ItemContext => ({ ...ITEM, locale });
const run = (name: string, payload: Record<string, unknown> = {}, locale?: string) => definitions[name]!(deps, ctx(locale), payload);
const runSummary = (name: string, locale = "en_US") => summaryDefinitions[name]!(deps, { ...PROJECT, locale }, {});

/** empty = no links · demo = «Load sample» (five demo campaign links + campaign name), unchecked · checked = the same, checked. */
async function reset(seed: string) {
  const jira = fakeJira();
  jira.issues = { [ITEM.issueId]: { key: ITEM.issueKey, summary: "Winter Flight launch", projectId: PROJECT.projectId } };
  for (const o of OTHERS) jira.issues[o.issueId] = { key: o.issueKey, summary: o.summary, projectId: PROJECT.projectId };
  deps = { kv: memoryKv(), jira, fetcher: fakeWeb(routes) };
  if (seed === "empty") return;
  await run("loadSample");
  if (seed === "checked") for (const url of sample.urls) await run("checkLink", { url });
  for (const o of OTHERS) {
    const c = { issueId: o.issueId, issueKey: o.issueKey, locale: "en_US" };
    for (const i of o.links) await definitions.addLink!(deps, c, { url: sample.urls[i] });
    if (seed === "checked") for (const i of o.checked) await definitions.checkLink!(deps, c, { url: sample.urls[i] });
  }
}

const body = async (req: IncomingMessage) => {
  let s = "";
  for await (const chunk of req) s += chunk;
  return s ? JSON.parse(s) : {};
};
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

await reset(process.env.PRATONTON_SEED ?? "demo");

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://pratonton");
  const send = (status: number, type: string, data: string | Buffer) => {
    res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
    res.end(data);
  };
  try {
    if (req.method === "POST" && url.pathname === "/__invoke") {
      const { functionKey, payload, locale, page } = await body(req);
      if (page === "summary") {
        if (!(functionKey in summaryDefinitions)) return send(404, "application/json", JSON.stringify({ ok: false, error: "internal" }));
        return send(200, "application/json", JSON.stringify(await runSummary(functionKey, locale)));
      }
      if (!(functionKey in definitions)) return send(404, "application/json", JSON.stringify({ ok: false, error: "internal" }));
      return send(200, "application/json", JSON.stringify(await run(functionKey, payload ?? {}, locale)));
    }
    if (req.method === "POST" && url.pathname === "/__reset") {
      await reset(url.searchParams.get("seed") ?? "demo");
      return send(200, "application/json", "{}");
    }
    if (url.pathname === "/__pratonton/bridge.js") return send(200, TYPES[".js"]!, await readFile(bridge));
    const page = url.pathname.startsWith("/summary/") ? "summary" : "panel";
    const file = url.pathname === "/" || url.pathname === "/summary/" ? "index.html" : path.basename(url.pathname);
    let data = await readFile(path.join(builds[page], file), "utf8");
    if (file === "index.html") data = data.replace('<script src="main.js">', '<script src="/__pratonton/bridge.js"></script>\n  <script src="main.js">');
    return send(200, TYPES[path.extname(file)] ?? "application/octet-stream", data);
  } catch (e) {
    return send(404, "text/plain", String(e).slice(0, 200));
  }
}).listen(port, "127.0.0.1", () => console.log(`pratonton: http://127.0.0.1:${port}/?theme=light&locale=en_US · summary: /summary/`));
