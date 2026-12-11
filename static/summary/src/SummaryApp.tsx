// Project summary page (L7): every work item of the project with campaign links, one row per link and its last verdict,
// filtered by state. One resolver call (projectSummary) fills the page; «Refresh» repeats it. Checking stays in the work
// item panel: this page reads what the panel stored, so it never starts outbound requests.
import { invoke, router } from "@forge/bridge";
import { useCallback, useEffect, useState, type MouseEvent } from "react";
import type { Fail } from "../../../src/core/handlers";
import { LINK_STATES, type SummaryView } from "../../../src/core/summary-view";
import { summaryConfig } from "../../../src/core/app-config";
import { BrandMark, VerdictIcon } from "../../panel/src/components/Icons";
import { errorText, useT, useWhen } from "../../panel/src/i18n";
import { linkLabel } from "../../panel/src/model";
import { filterItems, itemHref, type Filter } from "./model";

async function fetchSummary(): Promise<SummaryView | Fail> {
  try {
    const a = (await invoke("projectSummary", {})) as SummaryView | Fail | undefined;
    return a && typeof a === "object" && "ok" in a ? a : { ok: false, error: "internal" };
  } catch {
    return { ok: false, error: "internal" };
  }
}

export function SummaryApp({ siteUrl }: { siteUrl?: string }) {
  const t = useT();
  const when = useWhen();
  const [view, setView] = useState<SummaryView>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  const load = useCallback(async () => {
    setBusy(true);
    const a = await fetchSummary();
    setBusy(false);
    if (a.ok === false) return setError(errorText(t, a));
    setError(undefined);
    setView(a);
  }, [t]);

  useEffect(() => void load(), [load]);

  const open = (key: string) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    void router.navigate(`/browse/${encodeURIComponent(key)}`).catch(() => undefined);
  };

  const total = view ? LINK_STATES.reduce((n, s) => n + view.counts[s], 0) : 0;
  const shown = view ? filterItems(view.items, filter) : [];
  const shownLinks = shown.reduce((n, i) => n + i.links.length, 0);

  return (
    <main className="lp-sum" aria-busy={busy}>
      <header className="lp-sum__head">
        <BrandMark />
        <h1 className="lp-sum__title">{t("summary.title", { project: view?.projectKey ?? "…" })}</h1>
        <button type="button" className="lp-btn lp-btn--quiet lp-sum__refresh" onClick={() => void load()} disabled={busy}>
          {t("summary.refresh")}
        </button>
      </header>
      <p className="lp-muted lp-sum__lead">{t("summary.lead")}</p>

      {error && <p className="lp-error" role="alert">{error}</p>}
      {!view && !error && <p className="lp-muted" role="status">{t("summary.loading")}</p>}

      {view && !view.items.length && <p className="lp-sum__empty">{t("summary.empty")}</p>}

      {view && view.items.length > 0 && (
        <>
          <div className="lp-filter" role="radiogroup" aria-label={t("summary.filter.label")}>
            {(["all", ...LINK_STATES] as Filter[]).map((f) => (
              <button key={f} type="button" role="radio" aria-checked={filter === f} className="lp-filter__opt" data-filter={f}
                onClick={() => setFilter(f)}>
                {f !== "all" && <VerdictIcon verdict={f} />}
                <span>{t(f === "all" ? "summary.filter.all" : `summary.state.${f}`)}</span>
                <span className="lp-filter__count">{f === "all" ? total : view.counts[f]}</span>
              </button>
            ))}
          </div>
          <p className="lp-hint" aria-live="polite">
            {t("summary.showing", { links: shownLinks, items: shown.length })}
            {view.truncated && ` ${t("summary.truncated", { max: summaryConfig.maxItems.value })}`}
          </p>

          {shown.length === 0 ? (
            <p className="lp-sum__empty">{t("summary.emptyFilter")}</p>
          ) : (
            <table className="lp-table">
              <thead>
                <tr>
                  <th scope="col">{t("summary.col.item")}</th>
                  <th scope="col">{t("summary.col.link")}</th>
                  <th scope="col">{t("summary.col.result")}</th>
                </tr>
              </thead>
              {shown.map((item) => (
                <tbody key={item.key} className="lp-table__group" data-key={item.key}>
                  {item.links.map((l, i) => {
                    const { host, rest } = linkLabel(l.url);
                    return (
                      <tr key={l.url} data-state={l.state}>
                        {i === 0 && (
                          <th scope="rowgroup" rowSpan={item.links.length} className="lp-table__item">
                            <a className="lp-table__key" href={itemHref(item.key, siteUrl)} onClick={open(item.key)}
                              aria-label={t("summary.open", { key: item.key })}>
                              {item.key}
                            </a>
                            <span className="lp-table__summary">{item.summary}</span>
                            <span className={`lp-lozenge lp-lozenge--${item.appearance}`} data-status={item.status}>
                              {t(`status.${item.status}`)}
                            </span>
                          </th>
                        )}
                        <td className="lp-table__link">
                          <span className="lp-link__url" title={l.url}>
                            <span className="lp-link__host">{host}</span>
                            <span className="lp-link__rest">{rest}</span>
                          </span>
                        </td>
                        <td className="lp-table__result">
                          <div className="lp-table__res">
                          <VerdictIcon verdict={l.state} />
                          <span className="lp-table__why">
                            <span>
                              {l.state === "pass" ? t("summary.result.pass")
                                : l.state === "unchecked" ? t("summary.result.unchecked")
                                : t(l.reason ?? `summary.state.${l.state}`, l.params)}
                            </span>
                            {l.checkedAt && <span className="lp-hint">{t("summary.checkedAt", { when: when(l.checkedAt) })}</span>}
                          </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              ))}
            </table>
          )}
        </>
      )}
    </main>
  );
}
