// Panel head: mark, work item status lozenge (D28: same value as the work item property) and the link counts.
import type { ItemStatus } from "../api";
import { useT } from "../i18n";
import { BrandMark } from "./Icons";

export function Header({ status, busy, onRecheckAll }: { status: ItemStatus; busy: boolean; onRecheckAll?: () => void }) {
  const t = useT();
  return (
    <header className="lp-head">
      <BrandMark />
      <span className={`lp-lozenge lp-lozenge--${status.appearance}`} data-status={status.status}>
        {t(status.label)}
      </span>
      <span className="lp-head__count" aria-live="polite">
        {status.total ? t("panel.summary.counts", { checked: status.checked, total: status.total }) : t("panel.summary.none")}
      </span>
      {onRecheckAll && (
        <button type="button" className="lp-btn lp-btn--quiet lp-head__action" onClick={onRecheckAll} disabled={busy}>
          {t("panel.recheckAll")}
        </button>
      )}
    </header>
  );
}
