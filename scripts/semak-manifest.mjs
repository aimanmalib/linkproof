#!/usr/bin/env node
// Manifest gate without Forge credentials (D10). `forge lint` asks for a login once manifest.yml carries app.id, and
// Depot CI has no Forge credentials, so CI checks the manifest offline instead:
//   1. schema + module rules from the pinned @forge/manifest package (same major as the CLI's own copy);
//   2. every function handler "<file>.<export>" resolves to an exported function in dist/<file>.cjs (run `npm run bina` first);
//   3. every Custom UI resource path exists and holds an index.html.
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
for (const r of manifest.resources ?? []) {
  if (!existsSync(path.join(root, r.path, "index.html"))) problems.push(`resource ${r.key}: ${r.path}/index.html missing`);
}

if (problems.length) { for (const p of problems) console.error(`semak-manifest: ${p}`); process.exit(1); }
console.log(`semak-manifest: ok (${(manifest.modules?.function ?? []).length} functions, ${(manifest.resources ?? []).length} resources)`);
