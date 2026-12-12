// Builds the deployable app:
//   1. each Forge function entry in src/ -> dist/<name>.cjs (manifest: app.package.bundler manual@2026, path dist);
//   2. each Custom UI panel in static/<panel>/src (React, entry main.tsx) -> static/<panel>/build (manifest resource path).
// Why manual bundling: the built-in bundler does not follow this repo's TypeScript 7 + bundler-resolution setup (D10).
import { build } from "esbuild";
import { cpSync, rmSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const functions = ["resolver", "summary", "rovo", "validator"];
// Each Custom UI page; `shared` files are copied in from other pages' src (the summary page reuses the panel's base styles).
const panels = [
  { name: "panel", shared: [] },
  { name: "summary", shared: ["panel/src/panel.css", "panel/src/icon.svg"] },
];

rmSync(path.join(root, "dist"), { recursive: true, force: true });
await build({
  absWorkingDir: root,
  entryPoints: Object.fromEntries(functions.map((e) => [e, `src/${e}.ts`])),
  outdir: "dist",
  outExtension: { ".js": ".cjs" },
  bundle: true,
  platform: "node",
  target: "node22",
  format: "cjs",
  sourcemap: true,
  logLevel: "warning",
});

for (const { name: panel, shared } of panels) {
  const src = path.join(root, "static", panel, "src");
  const out = path.join(root, "static", panel, "build");
  rmSync(out, { recursive: true, force: true });
  for (const f of shared) cpSync(path.join(root, "static", f), path.join(out, path.basename(f)));
  for (const f of readdirSync(src)) if (/\.(html|css|svg)$/.test(f)) cpSync(path.join(src, f), path.join(out, f));
  await build({
    absWorkingDir: root,
    entryPoints: [path.join(src, "main.tsx")],
    outfile: path.join(out, "main.js"),
    bundle: true,
    platform: "browser",
    target: "es2022",
    format: "iife",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    minify: true,
    logLevel: "warning",
  });
}
console.log(`bina: ${functions.length} functions -> dist/, ${panels.length} panel(s) -> static/*/build`);
