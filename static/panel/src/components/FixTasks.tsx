// «Create fix tasks» in two steps: the panel first shows exactly which sub-tasks would be made (previewFixTasks), and only
// «Create n sub-tasks» sends `confirm: true`. Inline, not a modal: the panel iframe is short and the list is the decision.
import { useRef, useEffect } from "react";
import type { FixPreview } from "../api";
import { useT } from "../i18n";
import { linkLabel } from "../model";

export function FixTasks(p: {
  plan?: FixPreview;
  busy: boolean;
  notice?: string;
  onPreview: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useT();
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (p.plan) head.current?.focus();
  }, [p.plan]);
  const todo = p.plan?.tasks.filter((x) => !x.existing) ?? [];
  return (
    <div className="lp-fix">
      {!p.plan && (
        <button type="button" className="lp-btn lp-btn--quiet" onClick={p.onPreview} disabled={p.busy}>
          {t("panel.fixTasks.button")}
        </button>
      )}
      {p.notice && <p className="lp-notice" role="status">{p.notice}</p>}
      {p.plan && (
        <div className="lp-confirm" role="group" aria-labelledby="lp-confirm-title">
          <h3 className="lp-section__title" id="lp-confirm-title" tabIndex={-1} ref={head}>
            {todo.length ? t("panel.fixTasks.preview", { count: todo.length }) : t("panel.fixTasks.none")}
          </h3>
          {p.plan.tasks.length > 0 && (
            <ul className="lp-confirm__list">
              {p.plan.tasks.map((x) => (
                <li key={x.fingerprint} className={x.existing ? "is-existing" : undefined}>
                  <span className="lp-confirm__summary">{x.summary}</span>
                  <span className="lp-confirm__meta">
                    {linkLabel(x.url).host}
                    {x.existing ? `, ${t("panel.fixTasks.existing", { key: x.existing })}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {p.plan.unchecked > 0 && <p className="lp-muted">{t("panel.fixTasks.unchecked", { count: p.plan.unchecked })}</p>}
          <div className="lp-confirm__actions">
            {todo.length > 0 && (
              <button type="button" className="lp-btn lp-btn--primary" onClick={p.onConfirm} disabled={p.busy}>
                {t("panel.fixTasks.confirm", { count: todo.length })}
              </button>
            )}
            <button type="button" className="lp-btn lp-btn--quiet" onClick={p.onCancel} disabled={p.busy}>
              {t("panel.fixTasks.cancel")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
