// The deployable bundle must load under plain Node CommonJS and expose every manifest handler.
// Regression: @forge/resolver's default export arrived as the whole exports object ("not a constructor") in the bundle.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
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

  it("refuses a web trigger (D47: production carries no public URL that runs checks)", () => {
    expect(manifest.modules.webtrigger).toBeUndefined();
    const dir = mkdtempSync(path.join(tmpdir(), "lp-manifest-"));
    try {
      const withTrigger = readFileSync(path.join(root, "manifest.yml"), "utf8").replace(
        "\n  function:\n",
        "\n  webtrigger:\n    - key: selftest\n      function: resolver\n  function:\n",
      );
      writeFileSync(path.join(dir, "manifest.yml"), withTrigger);
      let err: { status?: number; stderr?: string } = {};
      try {
        execFileSync(process.execPath, ["scripts/semak-manifest.mjs", path.join(dir, "manifest.yml")], { cwd: root, stdio: "pipe", encoding: "utf8" });
      } catch (e) {
        err = e as typeof err;
      }
      expect(err.status).toBe(1);
      expect(err.stderr).toContain("webtrigger selftest: not allowed");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
