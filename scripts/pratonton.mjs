#!/usr/bin/env node
// Starts the local panel preview (scripts/pratonton/server.ts). Run `npm run pratonton` (builds first).
// The server is bundled with esbuild; each file's `import.meta.url` is fixed to its own source path, so the helpers that read
// site/ files relative to themselves work from the bundle too.
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outfile = path.join(root, "node_modules/.cache/linkproof-pratonton/server.mjs");
const LOADERS = { ".ts": "ts", ".tsx": "tsx", ".js": "js", ".mjs": "js" };

const metaUrl = {
  name: "own-import-meta-url",
  setup(b) {
    b.onLoad({ filter: /\.(ts|tsx|js|mjs)$/ }, async (args) => {
      if (args.path.includes(`${path.sep}node_modules${path.sep}`)) return undefined;
      const text = await readFile(args.path, "utf8");
      if (!text.includes("import.meta.url")) return undefined;
      return { contents: text.replaceAll("import.meta.url", JSON.stringify(pathToFileURL(args.path).href)), loader: LOADERS[path.extname(args.path)] };
    });
  },
};

await build({
  absWorkingDir: root,
  entryPoints: ["scripts/pratonton/server.ts"],
  outfile,
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  packages: "external",
  plugins: [metaUrl],
  logLevel: "warning",
});
await import(pathToFileURL(outfile).href);
