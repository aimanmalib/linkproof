// Panel components rendered to HTML (no browser): what the reader sees for the demo reports, in EN and BM.
import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement as h, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Report } from "../engine";
import { FixTasks } from "../static/panel/src/components/FixTasks";
import { Header } from "../static/panel/src/components/Header";
import { PreviewCards, STYLES } from "../static/panel/src/components/PreviewCards";
import { Results } from "../static/panel/src/components/Results";
import { TextContext, translator } from "../static/panel/src/i18n";

const golden = (id: string): Report => JSON.parse(readFileSync(path.resolve(__dirname, "golden", `${id}.json`), "utf8"));
const render = (el: ReactElement, locale = "en_US") => renderToStaticMarkup(h(TextContext.Provider, { value: translator(locale) }, el));
const noop = () => {};

describe("panel render", () => {
  it("results follow RT-P11 order and carry the reason and the fix", () => {
    const html = render(h(Results, { report: golden("bad-utm"), style: "chat", onStyle: noop }));
    const order = [...html.matchAll(/data-check="([a-z-]+)"/g)].map((m) => m[1]);
    expect(order).toEqual(["og-text", "og-image", "twitter-card", "robots-preview", "noindex", "http-status", "utm"]);
    expect(html).toContain("&quot;utm_sorce&quot; looks like a typo of utm_source.");
    expect(html).toContain('<span class="lp-check__fixlabel">Fix:</span> Rename &quot;utm_sorce&quot; to utm_source.');
  });

  it("draws the card from the page's tags in each of the three styles", () => {
    const preview = golden("good").preview!;
    for (const style of STYLES) {
      const html = render(h(PreviewCards, { preview, style, onStyle: noop }));
      expect(html).toContain(`lp-card--${style}`);
      expect(html).toContain("Winter Flight: kites built for the monsoon wind");
      expect(html).toContain('src="https://linkproof.sasateguh.com/demo/assets/winter-flight.png"');
      expect(html).toMatch(new RegExp(`role="radio" aria-checked="true"[^>]*>${["Chat", "Professional", "Social feed"][STYLES.indexOf(style)]}<`));
    }
  });

  it("shows the missing image as a gap, not a stock picture", () => {
    for (const style of STYLES) {
      const html = render(h(PreviewCards, { preview: golden("no-image").preview!, style, onStyle: noop }));
      expect(html).toContain("lp-card__img--none");
      expect(html).not.toContain("<img");
    }
  });

  it("says why there is no card when the page could not be read", () => {
    expect(render(h(PreviewCards, { style: "chat", onStyle: noop }))).toContain("The page could not be read");
  });

  it("head lozenge uses the status appearance and the label from the locale", () => {
    const status = { status: "fail" as const, total: 5, checked: 5, failing: 4, warning: 0, label: "status.fail", appearance: "removed" };
    const html = render(h(Header, { status, busy: false, onRecheckAll: noop }), "ms_MY");
    expect(html).toContain('class="lp-lozenge lp-lozenge--removed" data-status="fail">Baiki sebelum lancar<');
    expect(html).toContain("5 daripada 5 pautan disemak");
    expect(html).toContain("Semak semula semua");
  });

  it("fix tasks: confirm names the count of NEW sub-tasks; nothing to confirm when all exist", () => {
    const tasks = [
      { fingerprint: "a", url: "https://x.example/a", check: "utm", summary: "Fix campaign link: UTM tags: …" },
      { fingerprint: "b", url: "https://x.example/b", check: "noindex", summary: "Fix campaign link: Search indexing: …", existing: "LP-7" },
    ];
    const some = render(h(FixTasks, { plan: { ok: true, tasks, unchecked: 1 }, busy: false, onPreview: noop, onConfirm: noop, onCancel: noop }));
    expect(some).toContain("Linkproof will create 1 sub-task(s) under this work item:");
    expect(some).toContain(">Create 1 sub-task(s)<");
    expect(some).toContain("already LP-7");
    expect(some).toContain("1 link(s) are not checked yet and are left out.");
    const all = tasks.map((x) => ({ ...x, existing: "LP-9" }));
    const none = render(h(FixTasks, { plan: { ok: true, tasks: all, unchecked: 0 }, busy: false, onPreview: noop, onConfirm: noop, onCancel: noop }));
    expect(none).toContain("Every failing check already has a sub-task.");
    expect(none).not.toMatch(/>Create \d+ sub-task/);
  });
});
