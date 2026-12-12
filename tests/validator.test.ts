// Workflow validator (R2): the transition is refused while any link of the work item has a stored `fail` result; allowed with
// no links, only pass/warn, or links not yet checked. Reads KVS (the panel's results), not the work item property (D57).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parse } from "yaml";

vi.mock("@forge/kvs", () => ({ kvs: {}, WhereConditions: {} }));

const { validateTransition, shortLink } = await import("../src/core/validator");
const { validatorWith } = await import("../src/validator");
const { validatorConfig } = await import("../src/core/app-config");
const { keys, saveLinks } = await import("../src/core/store");
const { memoryKv } = await import("./helpers/fake-forge");
const en = (await import("../locales/en.json")).default as Record<string, string>;

const ISSUE = "10042";
const url = (n: number) => `https://shop.example.com/p/${n}?utm_source=mail&utm_medium=email&utm_campaign=x`;

async function item(verdicts: (string | null)[], extra: Record<string, string> = {}) {
  const kv = memoryKv();
  const urls = verdicts.map((_, i) => url(i + 1));
  await saveLinks(kv, ISSUE, { urls });
  for (const [i, v] of verdicts.entries()) {
    if (v) await kv.set(keys.result(ISSUE, urls[i]!), { url: urls[i], checkedAt: "2026-12-12T00:00:00.000Z", report: { verdict: v, results: [] } });
  }
  for (const [u, v] of Object.entries(extra)) {
    await kv.set(keys.result(ISSUE, u), { url: u, checkedAt: "2026-12-12T00:00:00.000Z", report: { verdict: v, results: [] } });
  }
  return kv;
}

afterEach(() => {
  (validatorConfig as { onError: string }).onError = "allow";
  vi.restoreAllMocks();
});

describe("validateTransition", () => {
  it("allows a work item without links", async () => {
    expect(await validateTransition(memoryKv(), ISSUE, "en")).toEqual({ result: true });
  });

  it("allows pass, warn and not-yet-checked links", async () => {
    expect(await validateTransition(await item(["pass", "warn", null]), ISSUE, "en")).toEqual({ result: true });
  });

  it("refuses while one link fails, naming it without its query and counting from the stored results", async () => {
    const out = await validateTransition(await item(["pass", "fail", null]), ISSUE, "en");
    expect(out.result).toBe(false);
    expect(out.errorMessage).toContain("1 of 3 campaign links");
    expect(out.errorMessage).toContain("shop.example.com/p/2");
    expect(out.errorMessage).not.toContain("utm_");
    expect(out.errorMessage).not.toContain("/p/1");
  });

  it("names at most validator.maxListedLinks failing links, then how many more", async () => {
    const max = validatorConfig.maxListedLinks.value;
    const out = await validateTransition(await item(Array(max + 2).fill("fail")), ISSUE, "en");
    expect(out.result).toBe(false);
    for (let i = 1; i <= max; i++) expect(out.errorMessage).toContain(`/p/${i}`);
    expect(out.errorMessage).not.toContain(`/p/${max + 1}`);
    expect(out.errorMessage).toContain(en["validator.more"]!.replace("{n}", "2"));
  });

  it("ignores a stored fail of a link no longer on the work item (the property would still say fail)", async () => {
    const kv = await item(["pass"], { [url(9)]: "fail" });
    expect(await validateTransition(kv, ISSUE, "en")).toEqual({ result: true });
  });

  it("answers in Malay for a Malay locale", async () => {
    const out = await validateTransition(await item(["fail"]), ISSUE, "ms_MY");
    expect(out.errorMessage).toContain("1 daripada 1 pautan kempen");
  });

  it("shortLink keeps host + path and returns non-URLs unchanged", () => {
    expect(shortLink("https://a.example.com/?utm_source=x")).toBe("a.example.com");
    expect(shortLink("https://a.example.com/x/y?q=1#h")).toBe("a.example.com/x/y");
    expect(shortLink("not a url")).toBe("not a url");
  });
});

describe("validator Forge function", () => {
  it("reads the work item id from the payload (number or string) and logs one line", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const kv = await item(["fail"]);
    const out = await validatorWith(() => kv)({ issue: { id: Number(ISSUE), key: "LP-1" }, transition: { to: { id: "31" } } });
    expect(out.result).toBe(false);
    expect(log).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(log.mock.calls[0]![0]))).toEqual({ event: "linkproof.validator", issueId: ISSUE, result: false });
  });

  it("allows the transition when results cannot be read (onError allow) and logs the error", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const broken = { ...memoryKv(), get: async () => Promise.reject(new Error("kvs down")) };
    expect(await validatorWith(() => broken)({ issue: { id: ISSUE } })).toEqual({ result: true });
    expect(await validatorWith(() => memoryKv())({})).toEqual({ result: true });
    expect(err).toHaveBeenCalledTimes(2);
  });

  it("refuses with a plain message when onError is block", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    (validatorConfig as { onError: string }).onError = "block";
    const broken = { ...memoryKv(), get: async () => Promise.reject(new Error("kvs down")) };
    expect(await validatorWith(() => broken)({ issue: { id: ISSUE } })).toEqual({ result: false, errorMessage: en["validator.unavailable"] });
  });
});

describe("validator manifest", () => {
  const manifest = parse(readFileSync(path.resolve(__dirname, "..", "manifest.yml"), "utf8"));
  it("declares one function validator for company- and team-managed projects, pointing at src/validator.ts validate", () => {
    const [v, ...more] = manifest.modules["jira:workflowValidator"];
    expect(more).toEqual([]);
    expect(v.expression).toBeUndefined();
    expect(v.projectTypes).toEqual(["company-managed", "team-managed"]);
    const fn = manifest.modules.function.find((f: { key: string }) => f.key === v.function);
    expect(fn?.handler).toBe("validator.validate");
  });
});

describe("semak-manifest guards the validator", () => {
  const root = path.resolve(__dirname, "..");
  const text = readFileSync(path.join(root, "manifest.yml"), "utf8");
  const run = (t: string) => {
    const dir = mkdtempSync(path.join(tmpdir(), "lp-val-"));
    try {
      writeFileSync(path.join(dir, "manifest.yml"), t);
      execFileSync(process.execPath, ["scripts/semak-manifest.mjs", path.join(dir, "manifest.yml")], { cwd: root, stdio: "pipe", encoding: "utf8" });
      return { status: 0, stderr: "" };
    } catch (e) {
      return e as { status: number; stderr: string };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it("refuses a validator function that is not declared", () => {
    const t = text.replace("      function: validator-fn\n", "      function: no-such-fn\n");
    expect(t).not.toBe(text);
    const out = run(t);
    expect(out.status).toBe(1);
    expect(out.stderr).toContain("function no-such-fn not declared");
  }, 60_000);

  it("refuses a validator with both function and expression", () => {
    const t = text.replace("      function: validator-fn\n", "      function: validator-fn\n      expression: 'true'\n");
    expect(t).not.toBe(text);
    const out = run(t);
    expect(out.status).toBe(1);
    expect(out.stderr).toContain("needs exactly one of function / expression");
  }, 60_000);
});
