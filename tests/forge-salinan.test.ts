// Two Forge apps from one code base (D48): manifest.yml carries the judges' app; scripts/forge-salinan.sh deploys the same
// HEAD as the Marketplace listing app from a temporary copy with config/forge-apps.json `listing.id`.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const root = path.resolve(__dirname, "..");
const apps = JSON.parse(readFileSync(path.join(root, "config/forge-apps.json"), "utf8"));
const manifest = parse(readFileSync(path.join(root, "manifest.yml"), "utf8"));
// scripts/forge-salinan.sh builds its copy with `git archive HEAD`. A source download without history (the ZIP from the
// repository page) has no .git, so the dry run cannot run there; inside a git checkout it always runs.
const hasGit = existsSync(path.join(root, ".git"));
const ARI = /^ari:cloud:ecosystem::app\/[0-9a-f-]{36}$/;

describe("two apps (D48)", () => {
  it("manifest.yml is the judges' app and the listing app has its own id", () => {
    expect(apps.judges.id).toMatch(ARI);
    expect(apps.listing.id).toMatch(ARI);
    expect(manifest.app.id).toBe(apps.judges.id);
    expect(apps.listing.id).not.toBe(apps.judges.id);
  });

  it.skipIf(!hasGit)("the dry run builds the copy under the listing id and leaves manifest.yml alone", () => {
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_") && k !== "FORGE_API_TOKEN"));
    const out = execFileSync("bash", ["scripts/forge-salinan.sh", "development", "--kering"], { cwd: root, env, encoding: "utf8" });
    expect(out).toContain("semak-manifest: ok");
    expect(out).toContain(`as ${apps.listing.id} to development`);
    expect(parse(readFileSync(path.join(root, "manifest.yml"), "utf8")).app.id).toBe(apps.judges.id);
  }, 120_000);
});
