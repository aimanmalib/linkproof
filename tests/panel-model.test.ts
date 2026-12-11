// Panel logic without a browser: result order (RT-P11), link labels, the check queue limit.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Report } from "../engine";
import { linkLabel, runLimited, sections } from "../static/panel/src/model";

const golden = (id: string): Report => JSON.parse(readFileSync(path.resolve(__dirname, "golden", `${id}.json`), "utf8"));

describe("panel model", () => {
  it("orders results: share card tags, robots.txt, indexing, status + redirects, UTM", () => {
    const order = sections(golden("good")).flatMap((s) => s.results.map((r) => `${s.key}:${r.id}`));
    expect(order).toEqual([
      "preview:og-text",
      "preview:og-image",
      "preview:twitter-card",
      "robots:robots-preview",
      "noindex:noindex",
      "redirects:http-status",
      "utm:utm",
    ]);
  });

  it("keeps the preview section (to say there is no card) when the page could not be read", () => {
    const report: Report = { ...golden("good"), complete: false, results: golden("good").results.filter((r) => r.id === "http-status" || r.id === "utm") };
    delete report.preview;
    expect(sections(report).map((s) => s.key)).toEqual(["preview", "redirects", "utm"]);
  });

  it("labels a link by host and path", () => {
    expect(linkLabel("https://a.example.com/x/y?utm_source=n")).toEqual({ host: "a.example.com", rest: "/x/y?utm_source=n" });
    expect(linkLabel("https://a.example.com/")).toEqual({ host: "a.example.com", rest: "" });
    expect(linkLabel("not a url")).toEqual({ host: "not a url", rest: "" });
  });

  it("runs every item, never more than the limit at once", async () => {
    let now = 0;
    let peak = 0;
    const done: number[] = [];
    await runLimited([1, 2, 3, 4, 5, 6, 7], 3, async (n) => {
      peak = Math.max(peak, ++now);
      await new Promise((r) => setTimeout(r, 5 * (n % 3)));
      now--;
      done.push(n);
    });
    expect(peak).toBe(3);
    expect(done.sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});
