// MCP (R1, D56): `rovo:mcp` exposes exactly one tool, `check_link`, a read-only (GET) action on the SAME Forge function as the
// agent's `check-link`, so an MCP client gets the same check and nothing is stored. A call from an MCP client has no Jira page
// behind it: the payload carries the inputs and maybe app ids, never a work item, and the answer must still come back (in EN).
// scripts/semak-manifest.mjs refuses an MCP tool that is not a declared action or not GET. skill.md (repo root, public) names
// the tool, its inputs, the server URL from app.id and every check id the answer can carry, so it cannot drift from the app.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { parse } from "yaml";

vi.mock("@forge/api", () => ({ fetch: async () => undefined, default: { asUser: () => ({}) }, route: String.raw }));
vi.mock("@forge/kvs", () => ({ kvs: {}, WhereConditions: {} }));

const rovo = await import("../src/rovo");
const { checkLinkAction } = await import("../src/core/rovo");
const { demoDeps } = await import("./helpers/fake-forge");
const { sample } = await import("../src/core/app-config");

const root = path.resolve(__dirname, "..");
const manifestText = readFileSync(path.join(root, "manifest.yml"), "utf8");
const manifest = parse(manifestText);
type Action = { key: string; function: string; actionVerb: string; inputs: Record<string, { required: boolean; type: string }> };
const actions: Action[] = manifest.modules.action;
const byKey = (k: string) => actions.find((a) => a.key === k)!;

describe("rovo:mcp manifest", () => {
  it("exposes one server with the single tool check_link", () => {
    const servers = manifest.modules["rovo:mcp"];
    expect(servers).toHaveLength(1);
    expect(servers[0].tools).toEqual(["check_link"]);
    expect(servers[0].name.length).toBeLessThanOrEqual(30);
  });

  it("runs the agent's check-link function, read-only, with the same inputs", () => {
    const tool = byKey("check_link");
    const agentAction = byKey("check-link");
    expect(tool.actionVerb).toBe("GET");
    expect(tool.function).toBe(agentAction.function);
    expect(Object.keys(tool.inputs)).toEqual(Object.keys(agentAction.inputs));
    expect(Object.entries(tool.inputs).map(([k, i]) => [k, i.required, i.type])).toEqual([["url", true, "string"], ["campaign", false, "string"]]);
    const fn = manifest.modules.function.find((f: { key: string }) => f.key === tool.function);
    expect(fn.handler).toBe("rovo.checkLink");
    expect(rovo.checkLink).toBeTypeOf("function");
  });
});

describe("check_link called from an MCP client", () => {
  it("answers without a Jira page behind the call, in English, storing nothing", async () => {
    const d = demoDeps();
    const ctx = rovo.agentContext({ url: sample.urls[2], context: { cloudId: "c-1", moduleKey: "check_link" } } as never);
    expect(ctx).toEqual({ locale: "en" });
    const out = await checkLinkAction(d, ctx, { url: sample.urls[2] });
    expect(out).toMatchObject({ ok: true, verdict: "fail", verdictLabel: "Fail", complete: true });
    expect(d.kv.data.size).toBe(0);
  });

  it("refuses an internal host before any fetch", async () => {
    const fetcher = vi.fn();
    const out = await checkLinkAction({ ...demoDeps(), fetcher } as never, { locale: "en" }, { url: "https://localhost/x" });
    expect(fetcher).not.toHaveBeenCalled();
    expect(out).toMatchObject({ ok: true, verdict: "fail", complete: false });
  });
});

describe("semak-manifest guards the MCP tools", () => {
  const run = (text: string) => {
    const dir = mkdtempSync(path.join(tmpdir(), "lp-mcp-"));
    try {
      writeFileSync(path.join(dir, "manifest.yml"), text);
      execFileSync(process.execPath, ["scripts/semak-manifest.mjs", path.join(dir, "manifest.yml")], { cwd: root, stdio: "pipe", encoding: "utf8" });
      return { status: 0, stderr: "" };
    } catch (e) {
      return e as { status: number; stderr: string };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it("refuses a tool that is not a declared action", () => {
    const out = run(manifestText.replace("      tools:\n        - check_link\n", "      tools:\n        - check_link\n        - not-an-action\n"));
    expect(out.status).toBe(1);
    expect(out.stderr).toContain("tool not-an-action is not a declared action");
  }, 60_000);

  it("refuses a tool that writes (actionVerb other than GET)", () => {
    const text = manifestText.replace(/(- key: check_link\n(?:.*\n)*?\s+actionVerb:) GET/, "$1 UPDATE");
    expect(text).not.toBe(manifestText);
    const out = run(text);
    expect(out.status).toBe(1);
    expect(out.stderr).toContain("tool check_link must be read-only");
  }, 60_000);
});

describe("skill.md", () => {
  const skill = readFileSync(path.join(root, "skill.md"), "utf8");

  it("has skill front matter naming the tool", () => {
    const fm = /^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n/.exec(skill);
    expect(fm).not.toBeNull();
    expect(fm![2]).toContain("check_link");
  });

  it("gives the server URL of this app id, every tool input and every check id", () => {
    const appId = /app\/([0-9a-f-]{36})$/.exec(manifest.app.id)![1];
    expect(skill).toContain(`https://mcp.atlassian.com/forge/${appId}`);
    for (const tool of manifest.modules["rovo:mcp"][0].tools) expect(skill).toContain(`\`${tool}\``);
    for (const input of Object.keys(byKey("check_link").inputs)) expect(skill).toContain(`\`${input}\``);
    const en = JSON.parse(readFileSync(path.join(root, "locales/en.json"), "utf8"));
    const ids = Object.keys(en).filter((k) => k.startsWith("check.")).map((k) => k.slice(6));
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(skill).toContain(`\`${id}\``);
  });

  it("its worked example matches the engine's answer for that demo page", () => {
    const golden = JSON.parse(readFileSync(path.join(root, "tests/golden/robots-blocked.json"), "utf8"));
    expect(skill).toContain("/demo/robots-blocked");
    expect(golden.verdict).toBe("fail");
    expect(skill).toMatch(/answer is \*\*Fail\*\*: robots\.txt blocks/);
    expect(golden.results.find((r: { id: string }) => r.id === "robots-preview").verdict).toBe("fail");
  });
});
