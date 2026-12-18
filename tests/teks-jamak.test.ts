// N10: two app texts the production shots showed wrong. (a) the project page said «5 links on 1 work items» — plural blocks in
// locales now follow Intl.PluralRules; (b) the panel kept «They are being checked now.» after every sample check had answered.
import { describe, expect, it } from "vitest";
import { t } from "../src/core/text";
import { sampleNotice } from "../static/panel/src/model";
import { translator } from "../static/panel/src/i18n";

describe("plural text", () => {
  it("project page count agrees with its numbers in EN, BM keeps the uncounted noun", () => {
    expect(t("en", "summary.showing", { links: 5, items: 1 })).toBe("5 links on 1 work item");
    expect(t("en", "summary.showing", { links: 1, items: 1 })).toBe("1 link on 1 work item");
    expect(t("en", "summary.showing", { links: 7, items: 3 })).toBe("7 links on 3 work items");
    expect(t("en", "summary.showing", { links: 0, items: 0 })).toBe("0 links on 0 work items");
    expect(t("ms", "summary.showing", { links: 5, items: 1 })).toBe("5 pautan pada 1 work item");
  });

  it("exact =n branches win, a missing parameter leaves the block as written, plain {x} still works around it", () => {
    expect(t("en", "{n, plural, =0 {no links} one {# link} other {# links}}", { n: 0 })).toBe("no links");
    expect(t("en", "panel.sample.loaded", { added: 1 })).toBe("1 sample link added. It is being checked now.");
    expect(t("en", "summary.showing", { links: 2 })).toBe("2 links on {items, plural, one {# work item} other {# work items}}");
  });
});

describe("sample notice", () => {
  const { t: en } = translator("en");
  const loaded = { added: 2, urls: ["https://a.example/x", "https://a.example/y"] };
  const result = { report: { verdict: "pass" } };

  it("says «being checked now» while a sample link is queued or in flight", () => {
    const links = [{ url: loaded.urls[0]!, result }, { url: loaded.urls[1]! }];
    expect(sampleNotice(en, loaded, links, new Set(), {})).toBe("2 sample links added. They are being checked now.");
    expect(sampleNotice(en, loaded, links.map((l) => ({ ...l, result })), new Set([loaded.urls[1]!]), {})).toContain("being checked now");
  });

  it("switches once every sample link has a result, an error, or is gone", () => {
    const done = sampleNotice(en, loaded, [{ url: loaded.urls[0]!, result }], new Set(), {});
    expect(done).toBe("2 sample links added and checked. Open a row to see why it passed or failed.");
    expect(sampleNotice(en, loaded, [{ url: loaded.urls[0]!, result }, { url: loaded.urls[1]! }], new Set(), { [loaded.urls[1]!]: "x" }))
      .not.toContain("being checked");
    expect(sampleNotice(translator("ms_MY").t, loaded, [], new Set(), {})).toBe(
      "2 pautan contoh ditambah dan sudah disemak. Buka satu baris untuk melihat sebab lulus atau gagal.",
    );
  });
});
