// «Load sample» / «Remove sample» (L6). Load is one click. Remove is one confirmation that lists exactly what goes (sample
// links + stored results, the sample fix sub-tasks by key, the campaign name the sample set); inline like «Create fix tasks»
// (D32): the panel iframe is short and the list is the decision.
import { useEffect, useRef } from "react";
import type { SamplePlan } from "../api";
import { useT } from "../i18n";

export function Sample(p: {
  loaded: boolean;
  plan?: SamplePlan;
  busy: boolean;
  notice?: string;
  error?: string;
  onLoad: () => void;
  onPreviewRemove: () => void;
  onConfirmRemove: () => void;
  onCancel: () => void;
}) {
  const t = useT();
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (p.plan) head.current?.focus();
  }, [p.plan]);
  return (
    <div className="lp-sample">
      {!p.loaded && (
        <>
          <p className="lp-muted">{t("panel.sample.intro")}</p>
          <div className="lp-confirm__actions">
            <button type="button" className="lp-btn lp-btn--quiet" onClick={p.onLoad} disabled={p.busy}>
              {t("panel.sample.load")}
            </button>
          </div>
        </>
      )}
      {p.loaded && !p.plan && (
        <div className="lp-confirm__actions">
          <button type="button" className="lp-btn lp-btn--quiet" onClick={p.onPreviewRemove} disabled={p.busy}>
            {t("panel.sample.remove")}
          </button>
        </div>
      )}
      {p.plan && (
        <div className="lp-confirm" role="group" aria-labelledby="lp-sample-title">
          <h3 className="lp-section__title" id="lp-sample-title" tabIndex={-1} ref={head}>{t("panel.sample.confirmTitle")}</h3>
          <ul className="lp-confirm__list">
            <li>{t("panel.sample.what.links", { count: p.plan.urls.length, results: p.plan.results })}</li>
            <li>{p.plan.tasks.length ? t("panel.sample.what.tasks", { keys: p.plan.tasks.join(", ") }) : t("panel.sample.what.noTasks")}</li>
            {p.plan.campaign && <li>{t("panel.sample.what.campaign", { campaign: p.plan.campaign })}</li>}
          </ul>
          <p className="lp-muted">{t("panel.sample.what.keep")}</p>
          <div className="lp-confirm__actions">
            <button type="button" className="lp-btn lp-btn--primary" onClick={p.onConfirmRemove} disabled={p.busy}>
              {t("panel.sample.confirm")}
            </button>
            <button type="button" className="lp-btn lp-btn--quiet" onClick={p.onCancel} disabled={p.busy}>
              {t("panel.sample.cancel")}
            </button>
          </div>
        </div>
      )}
      {p.error && <p className="lp-error" role="alert">{p.error}</p>}
      {p.notice && <p className="lp-notice" role="status">{p.notice}</p>}
    </div>
  );
}
