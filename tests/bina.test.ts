// The deployable bundle must load under plain Node CommonJS and expose every manifest handler.
// Regression: @forge/resolver's default export arrived as the whole exports object ("not a constructor") in the bundle.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const root = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);

describe("bina (Forge bundle)", () => {
  execFileSync(process.execPath, ["scripts/bina.mjs"], { cwd: root, stdio: "pipe" });
  const manifest = parse(readFileSync(path.join(root, "manifest.yml"), "utf8"));
  const functions: { key: string; handler: string }[] = manifest.modules.function;

  it.each(functions.map((f) => [f.key, f.handler]))("%s handler %s loads", (_key, handler) => {
    const [file, exportName] = handler.split(".");
    const mod = require(path.join(root, "dist", `${file}.cjs`));
    expect(mod[exportName!]).toBeTypeOf("function");
  });

  it("offline manifest check passes", () => {
    const out = execFileSync(process.execPath, ["scripts/semak-manifest.mjs"], { cwd: root, encoding: "utf8" });
    expect(out).toContain("semak-manifest: ok");
  }, 60_000);
});
