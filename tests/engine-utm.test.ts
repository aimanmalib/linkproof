import { describe, expect, it } from "vitest";
import { defaultConfig } from "../engine/config";
import { checkUtm, editDistance, suggestKey } from "../engine/utm";

const codes = (q: string, campaign?: string) =>
  checkUtm(new URL(`https://x.example.org/p?${q}`), defaultConfig, campaign).findings.map((f) => `${f.verdict}:${f.code}:${f.params?.key ?? ""}`);

describe("UTM hygiene", () => {
  it("passes a clean link and ignores non-UTM keys", () => {
    expect(codes("utm_source=news&utm_medium=email&utm_campaign=spring&ref=abc&page=2")).toEqual(["pass:utm.ok:"]);
  });

  it("fails each missing required key", () => {
    expect(codes("utm_source=news")).toEqual(["fail:utm.missing:utm_medium", "fail:utm.missing:utm_campaign"]);
    expect(codes("")).toHaveLength(3);
  });

  it("catches misspellings from the config map and by edit distance (incl. transposition)", () => {
    expect(codes("utm_src=a&utm_medium=b&utm_campaign=c")).toEqual(["fail:utm.misspelled:utm_src"]);
    expect(codes("utm_soucre=a&utm_medium=b&utm_campaign=c")).toEqual(["fail:utm.misspelled:utm_soucre"]);
    expect(codes("utmsource=a&utm_medium=b&utm_campaign=c")).toEqual(["fail:utm.misspelled:utmsource"]);
    expect(suggestKey("utm_campain", defaultConfig)).toBe("utm_campaign");
    expect(suggestKey("page", defaultConfig)).toBeUndefined();
  });

  it("does not also call a misspelled or mis-cased key missing", () => {
    const r = codes("utm_sorce=a&UTM_Medium=b&utm_campaign=c");
    expect(r).not.toContain("fail:utm.missing:utm_source");
    expect(r).not.toContain("fail:utm.missing:utm_medium");
    expect(r).toContain("fail:utm.uppercase-key:UTM_Medium");
  });

  it("warns on capitals in values, fails empty values, warns on repeats", () => {
    expect(codes("utm_source=News&utm_medium=email&utm_campaign=c")).toEqual(["warn:utm.uppercase-value:utm_source"]);
    expect(codes("utm_source=&utm_medium=email&utm_campaign=c")).toEqual(["fail:utm.empty-value:utm_source"]);
    expect(codes("utm_source=a&utm_source=b&utm_medium=email&utm_campaign=c")).toEqual(["warn:utm.duplicate:utm_source"]);
  });

  it("checks utm_campaign against the work item's campaign", () => {
    expect(codes("utm_source=a&utm_medium=b&utm_campaign=spring", "spring")).toEqual(["pass:utm.ok:"]);
    const r = checkUtm(new URL("https://x.example.org/?utm_source=a&utm_medium=b&utm_campaign=sprng"), defaultConfig, "spring");
    expect(r.verdict).toBe("fail");
    expect(r.params).toEqual({ expected: "spring", actual: "sprng" });
  });

  it("edit distance counts an adjacent swap as one step", () => {
    expect(editDistance("utm_source", "utm_soucre")).toBe(1);
    expect(editDistance("abc", "abc")).toBe(0);
    expect(editDistance("", "abc")).toBe(3);
  });
});
