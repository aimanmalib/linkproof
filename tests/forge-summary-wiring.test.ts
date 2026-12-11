// Forge wiring of the summary page (L7): the project comes from the Forge context only; the Jira search is one JQL with
// checked digits, paged by token; the KVS adapter turns a prefix into a `beginsWith` key query and hands the cursor on.
import { describe, expect, it, vi } from "vitest";

const kv = vi.hoisted(() => ({ calls: [] as unknown[][] }));
vi.mock("@forge/api", () => ({
  fetch: async () => undefined,
  default: { asUser: () => ({}) },
  route: (s: TemplateStringsArray, ...v: unknown[]) => s.reduce((a, part, i) => a + part + (i < v.length ? encodeURIComponent(String(v[i])) : ""), ""),
}));
vi.mock("@forge/kvs", () => {
  const q = {
    where: (...a: unknown[]) => (kv.calls.push(["where", ...a]), q),
    limit: (n: number) => (kv.calls.push(["limit", n]), q),
    cursor: (c: string) => (kv.calls.push(["cursor", c]), q),
    getMany: async () => ({ results: [{ key: "idx:1", value: { status: "pass", links: [] } }], nextCursor: "next" }),
  };
  return { kvs: { query: () => q }, WhereConditions: { beginsWith: (p: string) => ({ condition: "BEGINS_WITH", values: [p] }) } };
});

const { projectContext } = await import("../src/summary");
const { wrapWith } = await import("../src/forge/wrap");
const { summaryDefinitions } = await import("../src/core/definitions");
const { forgeJira } = await import("../src/forge/jira");
const { forgeKv } = await import("../src/forge/kv");
const { demoDeps } = await import("./helpers/fake-forge");

describe("summary page wiring", () => {
  it("takes the project from the Forge context, not from the payload", async () => {
    expect(projectContext({ extension: { project: { id: 10000, key: "LP" } }, locale: "ms_MY" })).toEqual({ projectId: "10000", projectKey: "LP", locale: "ms_MY" });
    expect(projectContext({ extension: { project: { id: "10000 OR 1=1", key: "LP" } } })).toBeUndefined();
    expect(projectContext({ extension: { issue: { id: "1", key: "LP-1" } } })).toBeUndefined();
    const call = wrapWith(projectContext, "no-project", "projectSummary", summaryDefinitions.projectSummary!, () => demoDeps());
    expect(await call({ payload: { projectId: "10000" }, context: {} })).toEqual({ ok: false, error: "no-project" });
    expect(await call({ context: { extension: { project: { id: "10000", key: "LP" } } } })).toMatchObject({ ok: true, projectKey: "LP" });
  });

  it("searches Jira with one JQL of checked digits, page by page", async () => {
    const bodies: Record<string, unknown>[] = [];
    const pages = [
      { issues: [{ id: "11", key: "LP-1", fields: { summary: "One" } }], nextPageToken: "t2" },
      { issues: [{ id: "12", key: "LP-2", fields: { summary: "Two" } }] },
    ];
    const requester = {
      requestJira: async (path: string, init: { body: string }) => {
        expect(path).toBe("/rest/api/3/search/jql");
        bodies.push(JSON.parse(init.body));
        return { ok: true, status: 200, json: async () => pages[bodies.length - 1] };
      },
    };
    const jira = forgeJira(requester as never);
    expect(await jira.issuesInProject("10000", ["11", "12"])).toEqual([
      { id: "11", key: "LP-1", summary: "One" },
      { id: "12", key: "LP-2", summary: "Two" },
    ]);
    expect(bodies[0]).toEqual({ jql: "project = 10000 AND id in (11,12) ORDER BY key ASC", fields: ["summary"], maxResults: 2 });
    expect(bodies[1]).toMatchObject({ nextPageToken: "t2" });
    await expect(jira.issuesInProject("10000", ["11) OR (1=1"])).rejects.toThrow(/issuesInProject/);
    expect(await jira.issuesInProject("10000", [])).toEqual([]);
  });

  it("lists KVS keys by prefix with a cursor", async () => {
    const page = await forgeKv.list("idx:", 100, "prev");
    expect(page).toEqual({ entries: [{ key: "idx:1", value: { status: "pass", links: [] } }], cursor: "next" });
    expect(kv.calls).toEqual([["where", "key", { condition: "BEGINS_WITH", values: ["idx:"] }], ["limit", 100], ["cursor", "prev"]]);
  });
});
