// Builds the deployable app:
//   1. each Forge function entry in src/ -> dist/<name>.cjs (manifest: app.package.bundler manual@2026, path dist);
//   2. each Custom UI panel in static/<panel>/src -> static/<panel>/build (manifest resource path).
// Why manual bundling: the built-in bundler does not follow this repo's TypeScript 7 + bundler-resolution setup (D10).
import { build } from "esbuild";
import { cpSync, rmSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const functions = ["resolver", "selftest"];
const panels = ["panel"];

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

for (const panel of panels) {
  const src = path.join(root, "static", panel, "src");
  const out = path.join(root, "static", panel, "build");
  rmSync(out, { recursive: true, force: true });
  for (const f of readdirSync(src)) if (!f.endsWith(".ts")) cpSync(path.join(src, f), path.join(out, f));
  await build({
    absWorkingDir: root,
    entryPoints: [path.join(src, "main.ts")],
    outfile: path.join(out, "main.js"),
    bundle: true,
    platform: "browser",
    target: "es2022",
    format: "iife",
    minify: true,
    logLevel: "warning",
  });
}
console.log(`bina: ${functions.length} functions -> dist/, ${panels.length} panel(s) -> static/*/build`);
