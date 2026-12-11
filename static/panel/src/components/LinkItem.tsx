// One listed link: a row that opens its results, with Re-check and Remove. The verdict mark «stamps» in when a check lands.
import { useId } from "react";
import type { StoredResult } from "../api";
import { useT, useWhen } from "../i18n";
import { linkLabel } from "../model";
import { Chevron, RecheckIcon, RemoveIcon, VerdictIcon } from "./Icons";
import type { CardStyle } from "./PreviewCards";
import { Results } from "./Results";

export interface LinkItemProps {
  url: string;
  result?: StoredResult;
  checking: boolean;
  open: boolean;
  error?: string;
  style: CardStyle;
  onStyle: (s: CardStyle) => void;
  onToggle: () => void;
  onRecheck: () => void;
  onRemove: () => void;
}

export function LinkItem(p: LinkItemProps) {
  const t = useT();
  const when = useWhen();
  const { host, rest } = linkLabel(p.url);
  const verdict = p.checking ? "checking" : (p.result?.report.verdict ?? "unchecked");
  const id = useId();
  return (
    <li className={`lp-link${p.open ? " is-open" : ""}`} data-verdict={verdict}>
      <div className="lp-link__row">
        <button type="button" className="lp-link__toggle" aria-expanded={p.open} aria-controls={id} onClick={p.onToggle}>
          <VerdictIcon key={`${verdict}-${p.result?.checkedAt ?? ""}`} verdict={verdict} />
          <span className="lp-link__text">
            <span className="lp-link__url" title={p.url}>
              <span className="lp-link__host">{host}</span>
              <span className="lp-link__rest">{rest}</span>
            </span>
            <span className="lp-link__meta">
              {p.checking
                ? t("panel.link.checking")
                : p.result
                  ? `${t(`verdict.${p.result.report.verdict}`)}, ${t("panel.link.checkedAt", { time: when(p.result.checkedAt) })}`
                  : t("panel.link.notChecked")}
            </span>
          </span>
          <Chevron />
        </button>
        <button type="button" className="lp-iconbtn" onClick={p.onRecheck} disabled={p.checking}
          aria-label={t("panel.link.recheckLabel", { url: p.url })} title={t("panel.link.recheck")}>
          <RecheckIcon />
        </button>
        <button type="button" className="lp-iconbtn" onClick={p.onRemove} disabled={p.checking}
          aria-label={t("panel.link.removeLabel", { url: p.url })} title={t("panel.link.remove")}>
          <RemoveIcon />
        </button>
      </div>
      {p.error && <p className="lp-error" role="alert">{p.error}</p>}
      {p.open && (
        <div className="lp-link__detail" id={id}>
          {p.result ? (
            <Results report={p.result.report} style={p.style} onStyle={p.onStyle} />
          ) : (
            <p className="lp-muted">{p.checking ? t("panel.link.checking") : t("panel.link.notChecked")}</p>
          )}
        </div>
      )}
    </li>
  );
}
