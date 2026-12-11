// «Load sample» / «Remove sample» in the panel (L6), rendered to HTML: the one confirmation names everything that goes.
import { createElement as h, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Sample } from "../static/panel/src/components/Sample";
import { errorText, TextContext, translator } from "../static/panel/src/i18n";

const render = (el: ReactElement, locale = "en_US") => renderToStaticMarkup(h(TextContext.Provider, { value: translator(locale) }, el));
const noop = () => {};
const base = { busy: false, onLoad: noop, onPreviewRemove: noop, onConfirmRemove: noop, onCancel: noop };
const plan = { ok: true as const, urls: ["a", "b", "c", "d", "e"], results: 5, tasks: ["MKT-13", "MKT-14"], campaign: "winter-flight" };

describe("panel sample", () => {
  it("offers Load sample until the sample is on the work item, then Remove sample", () => {
    expect(render(h(Sample, { ...base, loaded: false }))).toContain(">Load sample</button>");
    const loaded = render(h(Sample, { ...base, loaded: true }));
    expect(loaded).toContain(">Remove sample</button>");
    expect(loaded).not.toContain("Load sample");
  });

  it("the confirmation lists links, results, sub-task keys and the campaign name, in EN and BM", () => {
    const en = render(h(Sample, { ...base, loaded: true, plan }));
    expect(en).toContain("5 sample link(s) and 5 stored result(s)");
    expect(en).toContain("Sample fix sub-tasks, deleted from Jira: MKT-13, MKT-14");
    expect(en).toContain("Campaign name winter-flight");
    expect(en).toContain("Links you added yourself stay.");
    expect(en.match(/<button/g)).toHaveLength(2);
    const ms = render(h(Sample, { ...base, loaded: true, plan: { ...plan, tasks: [], campaign: undefined } }), "ms_MY");
    expect(ms).toContain("Tiada sub-tugas pembaikan contoh untuk dipadam");
    expect(ms).not.toContain("Nama kempen");
  });

  it("names the sub-tasks Jira would not delete", () => {
    const { t } = translator("en");
    expect(errorText(t, { error: "sample-tasks-kept", params: { keys: "MKT-14" } })).toBe(
      "Jira did not let Linkproof delete MKT-14. Delete them in Jira, then remove the sample again.",
    );
  });
});
