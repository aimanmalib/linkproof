#!/usr/bin/env node
// Manifest gate without Forge credentials (D10). `forge lint` asks for a login once manifest.yml carries app.id, and
// Depot CI has no Forge credentials, so CI checks the manifest offline instead:
//   1. schema + module rules from the pinned @forge/manifest package (same major as the CLI's own copy);
//   2. every function handler "<file>.<export>" resolves to an exported function in dist/<file>.cjs (run `npm run bina` first);
//   3. every Custom UI resource path exists and holds an index.html; a Rovo prompt resource holds its prompt file;
//   4. every Rovo agent action is declared, and every action names a declared function;
//   5. no web trigger: production installs must not carry a public URL that runs checks (D47, the dev `selftest` is gone);
//   6. every MCP tool is a declared read-only (GET) action: MCP clients call it from outside Jira (R1, D56).
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const root = process.cwd();
const manifestPath = path.resolve(process.argv[2] ?? "manifest.yml");
const problems = [];

const { validate } = require("@forge/manifest");
const res = await validate(false, manifestPath);
for (const e of res.errors ?? []) if (e.level === "error") problems.push(`schema: ${e.message} (line ${e.line ?? "?"})`);

const yaml = require("yaml");
const manifest = yaml.parse(readFileSync(manifestPath, "utf8"));
for (const fn of manifest.modules?.function ?? []) {
  const [file, exportName] = String(fn.handler).split(".");
  const bundle = path.join(root, manifest.app?.package?.path ?? "dist", `${file}.cjs`);
  if (!existsSync(bundle)) { problems.push(`function ${fn.key}: ${path.relative(root, bundle)} missing (npm run bina)`); continue; }
  const mod = require(bundle);
  if (typeof mod[exportName] !== "function" && typeof mod[exportName] !== "object") problems.push(`function ${fn.key}: export ${exportName} missing in ${file}.cjs`);
}
// A resource named by a Rovo agent prompt (`resource:<key>;<file>`) holds that file; every other resource is a Custom UI page.
const promptFiles = new Map();
for (const a of manifest.modules?.["rovo:agent"] ?? []) {
  const m = /^resource:([^;]+);(.+)$/.exec(String(a.prompt));
  if (m) promptFiles.set(m[1], m[2]);
  const actionKeys = new Set((manifest.modules?.action ?? []).map((x) => x.key));
  for (const k of a.actions ?? []) if (!actionKeys.has(k)) problems.push(`rovo:agent ${a.key}: action ${k} not declared`);
}
const functionKeys = new Set((manifest.modules?.function ?? []).map((f) => f.key));
for (const x of manifest.modules?.action ?? []) if (!functionKeys.has(x.function)) problems.push(`action ${x.key}: function ${x.function} not declared`);
for (const r of manifest.resources ?? []) {
  const file = promptFiles.get(r.key) ?? "index.html";
  if (!existsSync(path.join(root, r.path, file))) problems.push(`resource ${r.key}: ${r.path}/${file} missing`);
}
for (const key of promptFiles.keys()) if (!(manifest.resources ?? []).some((r) => r.key === key)) problems.push(`prompt resource ${key} not declared`);

const actionsByKey = new Map((manifest.modules?.action ?? []).map((x) => [x.key, x]));
for (const m of manifest.modules?.["rovo:mcp"] ?? []) {
  for (const k of m.tools ?? []) {
    const a = actionsByKey.get(k);
    if (!a) problems.push(`rovo:mcp ${m.key}: tool ${k} is not a declared action`);
    else if (a.actionVerb !== "GET") problems.push(`rovo:mcp ${m.key}: tool ${k} must be read-only (actionVerb GET, not ${a.actionVerb})`);
  }
}

// Workflow validator (R2, D57): exactly one of `function` / `expression`; the function must be declared.
for (const v of manifest.modules?.["jira:workflowValidator"] ?? []) {
  if (Boolean(v.function) === Boolean(v.expression)) problems.push(`jira:workflowValidator ${v.key}: needs exactly one of function / expression`);
  else if (v.function && !functionKeys.has(v.function)) problems.push(`jira:workflowValidator ${v.key}: function ${v.function} not declared`);
}

for (const w of manifest.modules?.webtrigger ?? []) problems.push(`webtrigger ${w.key}: not allowed (D47, production has no web trigger)`);

if (problems.length) { for (const p of problems) console.error(`semak-manifest: ${p}`); process.exit(1); }
console.log(`semak-manifest: ok (${(manifest.modules?.function ?? []).length} functions, ${(manifest.resources ?? []).length} resources)`);
