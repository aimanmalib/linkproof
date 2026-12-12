"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { checkOnSite, sample, sections, text, type Report } from "@/lib/engine/linkproof-engine.min.js";
import { config } from "@/lib/config";
import { useT } from "@/components/kit/providers";
import { Segmented } from "@/components/kit/segmented";
import { CARD_STYLES, ShareCard, type CardStyle } from "@/components/check/share-card";
import demoPages from "@/data/demo-pages.json";

// The interactive checker (PELAN W2): the Jira app's engine, bundled for the browser, run on this site's five demo pages.
// Picking a page runs the check at once; the result reads in the panel's order (RT-P11): card, robots, indexing, redirects, UTM.
const FIRST = "no-image";
const pathOf = (url: string) => new URL(url).pathname;
const links = demoPages.pages.map(({ id }) => ({ id, url: sample.urls.find((u) => pathOf(u) === `${demoPages.base}/${id}`) ?? "" }));

type State = { kind: "running"; id: string } | { kind: "done"; id: string; report: Report } | { kind: "error"; id: string; message: string };

export function Checker() {
  const { t, locale } = useT();
  const e = useCallback((key: string, params?: Record<string, string | number>) => text(locale, key, params), [locale]);
  const [id, setId] = useState(FIRST);
  const [style, setStyle] = useState<CardStyle>("chat");
  const [state, setState] = useState<State>({ kind: "running", id: FIRST });
  const run = useRef(0);

  const check = useCallback(async (next: string) => {
    const mine = ++run.current;
    setId(next);
    setState({ kind: "running", id: next });
    const url = links.find((l) => l.id === next)!.url;
    try {
      const report = await checkOnSite(url, config.url, window.location.origin, (u, init) => fetch(u, init));
      if (mine === run.current) setState({ kind: "done", id: next, report });
    } catch (err) {
      if (mine === run.current) setState({ kind: "error", id: next, message: err instanceof Error ? err.message : String(err) });
    }
  }, []);

  useEffect(() => {
    void check(FIRST);
  }, [check]);

  const current = links.find((l) => l.id === id)!;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <fieldset className="min-w-0">
        <legend className="mb-3 text-sm font-semibold">{t("checker.pick")}</legend>
        <ul className="border-t border-foreground">
          {links.map((link) => (
            <li key={link.id} className="border-b">
              <label className="flex min-h-touch cursor-pointer items-start gap-3 py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
                <input
                  type="radio"
                  name="demo-page"
                  value={link.id}
                  checked={id === link.id}
                  onChange={() => void check(link.id)}
                  className="mt-1 size-4 shrink-0 accent-foreground"
                />
                <span className="min-w-0">
                  <span className="block font-mono text-sm font-semibold">{pathOf(link.url)}</span>
                  <span className="block text-muted-foreground">{t(`checker.pages.${link.id}`)}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-prose text-sm text-muted-foreground">{t("checker.guide")}</p>
      </fieldset>

      <section className="min-w-0" aria-live="polite" aria-busy={state.kind === "running"} data-testid="checker-result" data-state={state.kind} data-page={state.id}>
        {state.kind === "running" && <p className="py-3 font-mono text-sm">{t("checker.running", { path: pathOf(current.url) })}</p>}
        {state.kind === "error" && (
          <div className="py-3">
            <p>{t("checker.error", { message: state.message })}</p>
            <button type="button" onClick={() => void check(id)} className="mt-3 inline-flex min-h-touch items-center rounded-lg border border-foreground px-4 font-semibold">
              {t("checker.again")}
            </button>
          </div>
        )}
        {state.kind === "done" && <Result report={state.report} e={e} t={t} style={style} onStyle={setStyle} />}
      </section>
    </div>
  );
}

type Fmt = (key: string, params?: Record<string, string | number>) => string;

function Result({ report, e, t, style, onStyle }: { report: Report; e: Fmt; t: Fmt; style: CardStyle; onStyle: (s: CardStyle) => void }) {
  const passed = report.results.filter((r) => r.verdict === "pass").length;
  return (
    <div data-verdict={report.verdict}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-foreground pb-3">
        <h3 className="text-xl font-bold" data-testid="checker-verdict">
          {t(`checker.verdict.${report.verdict}`)}
        </h3>
        <p className="text-sm">{t("checker.passed", { passed, total: report.results.length })}</p>
      </div>
      <p className="mt-2 font-mono text-xs break-all text-muted-foreground">{t("checker.checked", { url: report.url, ms: Math.round(report.elapsedMs) })}</p>

      <div className="mt-6 flex flex-col gap-8">
        <div className="min-w-0 max-w-md">
          <Segmented
            legend={e("panel.preview.styles")}
            name="card-style"
            value={style}
            onChange={(v) => onStyle(v as CardStyle)}
            options={CARD_STYLES.map((s) => ({ value: s, label: e(`panel.preview.style.${s}`) }))}
          />
          <div className="mt-4" data-testid="checker-card">
            {report.preview ? (
              <ShareCard preview={report.preview} style={style} words={{ noImage: e("panel.preview.noImage"), noTitle: e("panel.preview.noTitle") }} />
            ) : (
              <p className="text-muted-foreground">{e("panel.preview.unavailable")}</p>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <h4 className="text-sm font-semibold">{t("checker.results")}</h4>
          <ul className="mt-2 border-t border-foreground">
            {sections(report).flatMap((s) =>
              s.results.map((r) => (
                <li key={r.id} className="border-b py-3" data-check={r.id} data-result={r.verdict}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-semibold">{e(`check.${r.id}`)}</span>
                    <span className={cn("shrink-0 font-mono text-sm font-semibold", r.verdict === "fail" && "text-primary")}>{e(`verdict.${r.verdict}`)}</span>
                  </div>
                  <p className="mt-1 text-sm">{e(r.reason, r.params)}</p>
                  {r.fix && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {e("panel.fix")} {e(r.fix, r.params)}
                    </p>
                  )}
                  {r.id === "http-status" && report.chain.length > 0 && (
                    <ol className="mt-2 font-mono text-xs text-muted-foreground" aria-label={e("panel.chain")}>
                      {report.chain.map((hop, i) => (
                        <li key={i} className="break-all">
                          {hop.status} {hop.url}
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              )),
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
