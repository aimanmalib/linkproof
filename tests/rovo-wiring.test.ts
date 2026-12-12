// Rovo wiring (L8): the manifest declares one agent with exactly the two read-only (GET) actions, each action's inputs are the
// ones the handler reads, each function points at an export of src/rovo.ts, and the app calls no model. The Forge function
// takes the work item / project from the payload's Forge context, logs one line per call and answers a throw as `internal`.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { parse } from "yaml";

vi.mock("@forge/api", () => ({
  fetch: async () => undefined,
  default: { asUser: () => ({}) },
  route: (s: TemplateStringsArray, ...v: unknown[]) => s.reduce((a, part, i) => a + part + (i < v.length ? encodeURIComponent(String(v[i])) : ""), ""),
}));
vi.mock("@forge/kvs", () => ({ kvs: {}, WhereConditions: {} }));

const rovo = await import("../src/rovo");
const { demoDeps } = await import("./helpers/fake-forge");
const { sample } = await import("../src/core/app-config");
const { forgeJira } = await import("../src/forge/jira");

const root = path.resolve(__dirname, "..");
const manifest = parse(readFileSync(path.join(root, "manifest.yml"), "utf8"));
const actions: { key: string; function: string; actionVerb: string; inputs: Record<string, { required: boolean }> }[] = manifest.modules.action;
const functions: { key: string; handler: string }[] = manifest.modules.function;

describe("Rovo manifest", () => {
  it("declares one agent with the two actions, both read-only", () => {
    const [agent, ...more] = manifest.modules["rovo:agent"];
    expect(more).toEqual([]);
    expect(agent.name).toBe("Linkproof");
    expect(agent.actions).toEqual(["check-link", "campaign-status"]);
    // The third action is the MCP tool (R1, tests/rovo-mcp.test.ts); it is not one of the agent's actions.
    expect(actions.map((a) => a.key)).toEqual(["check_link", ...agent.actions]);
    for (const a of actions) expect(a.actionVerb).toBe("GET");
  });

  it("maps each action to an export of src/rovo.ts with the inputs the handler reads", () => {
    const want: Record<string, { exp: string; inputs: string[]; required: string[] }> = {
      "check-link": { exp: "checkLink", inputs: ["url", "campaign"], required: ["url"] },
      check_link: { exp: "checkLink", inputs: ["url", "campaign"], required: ["url"] },
      "campaign-status": { exp: "campaignStatus", inputs: ["workItem", "project"], required: [] },
    };
    for (const a of actions) {
      const fn = functions.find((f) => f.key === a.function)!;
      expect(fn.handler).toBe(`rovo.${want[a.key]!.exp}`);
      expect((rovo as Record<string, unknown>)[want[a.key]!.exp]).toBeTypeOf("function");
      expect(Object.keys(a.inputs)).toEqual(want[a.key]!.inputs);
      expect(Object.entries(a.inputs).filter(([, i]) => i.required).map(([k]) => k)).toEqual(want[a.key]!.required);
    }
  });

  it("keeps the prompt in a file, starters within Rovo's limit, the demo starter on a sample link, and no model in the app", () => {
    const agent = manifest.modules["rovo:agent"][0];
    const [, key, file] = /^resource:([^;]+);(.+)$/.exec(agent.prompt)!;
    const res = manifest.resources.find((r: { key: string }) => r.key === key);
    const prompt = readFileSync(path.join(root, res.path, file!), "utf8");
    expect(prompt).toContain("check-link");
    expect(prompt).toContain("campaign-status");
    for (const s of agent.conversationStarters) expect(s.length).toBeLessThanOrEqual(85);
    const demoUrl = /https:\/\/\S+?(?=\s|\?$|$)/.exec(agent.conversationStarters[0])![0].replace(/\?$/, "");
    expect(sample.urls.some((u) => u.startsWith(`${demoUrl}?`))).toBe(true);
    const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
    expect(Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter((n) => /llm|openai|anthropic/i.test(n))).toEqual([]);
    expect(Object.keys(manifest.modules).filter((m) => /llm/i.test(m))).toEqual([]);
  });
});

describe("Rovo function wiring", () => {
  it("reads the work item and project keys from the Forge context only when they are strings", () => {
    expect(rovo.agentContext({ context: { jira: { issueKey: "LP-1", projectKey: "LP" } } })).toEqual({ issueKey: "LP-1", projectKey: "LP", locale: "en" });
    expect(rovo.agentContext({ context: { jira: { issueKey: 1, projectKey: 5678 } } })).toEqual({ locale: "en" });
    expect(rovo.agentContext(undefined)).toEqual({ locale: "en" });
    expect(rovo.agentContext({ workItem: "LP-9", projectKey: "LP", context: {} })).toEqual({ locale: "en" });
  });

  it("runs the core action with the payload inputs and logs one line without page content", async () => {
    const logs: string[] = [];
    const spy = vi.spyOn(console, "log").mockImplementation((l: string) => void logs.push(l));
    const run = rovo.action("check-link", (d, ctx, inputs) => (import("../src/core/rovo").then((m) => m.checkLinkAction(d, ctx, inputs))) as never, () => demoDeps());
    const out = (await run({ url: sample.urls[2], context: { jira: { issueKey: "LP-1" } } })) as { ok: boolean; verdict: string };
    spy.mockRestore();
    expect(out).toMatchObject({ ok: true, verdict: "fail" });
    expect(logs.map((l) => JSON.parse(l))).toEqual([{ event: "linkproof.rovo", action: "check-link", ok: true, verdict: "fail" }]);
  });

  it("answers a throw as internal and logs it", async () => {
    const errs: string[] = [];
    const spy = vi.spyOn(console, "error").mockImplementation((l: string) => void errs.push(l));
    const run = rovo.action("campaign-status", async () => {
      throw new Error("boom");
    }, () => demoDeps());
    expect(await run({})).toEqual({ ok: false, error: "internal", message: "Something went wrong. Try again." });
    spy.mockRestore();
    expect(JSON.parse(errs[0]!)).toMatchObject({ event: "linkproof.error", call: "rovo.campaign-status" });
  });
});

describe("Jira lookups for the actions (as the user)", () => {
  it("escapes the key in the path, returns id + key, and turns 404 into a JiraError", async () => {
    const paths: string[] = [];
    const answers: Record<string, { status: number; body: unknown }> = {
      "/rest/api/3/issue/LP-1?fields=summary": { status: 200, body: { id: 10042, key: "LP-1", fields: { summary: "Winter" } } },
      "/rest/api/3/project/LP": { status: 200, body: { id: "10000", key: "LP" } },
    };
    const requester = {
      async requestJira(p: string) {
        paths.push(p);
        const a = answers[p] ?? { status: 404, body: {} };
        return { ok: a.status < 300, status: a.status, json: async () => a.body };
      },
    };
    const jira = forgeJira(requester as never);
    expect(await jira.issueRef("LP-1")).toEqual({ id: "10042", key: "LP-1", summary: "Winter" });
    expect(await jira.projectRef("LP")).toEqual({ id: "10000", key: "LP" });
    await expect(jira.issueRef("LP-1/../x")).rejects.toMatchObject({ status: 404, call: "issueRef" });
    await expect(jira.projectRef("NOPE")).rejects.toMatchObject({ status: 404, call: "projectRef" });
    expect(paths[2]).toBe("/rest/api/3/issue/LP-1%2F..%2Fx?fields=summary");
  });
});
