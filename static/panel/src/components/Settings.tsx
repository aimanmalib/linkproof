// Work item settings: the campaign name UTM tags must carry, and the optional Jira field the links are read from.
import { useId, useState, type FormEvent } from "react";
import type { ItemView } from "../api";
import { useT } from "../i18n";

export function Settings(p: {
  settings: ItemView["settings"];
  busy: boolean;
  notice?: string;
  error?: string;
  onSave: (campaign: string, urlField: string) => void;
  onImport: () => void;
}) {
  const t = useT();
  const id = useId();
  const [campaign, setCampaign] = useState(p.settings.campaign ?? "");
  const [field, setField] = useState(p.settings.urlField ?? "");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    p.onSave(campaign, field);
  };
  return (
    <details className="lp-settings">
      <summary>{t("panel.settings.heading")}</summary>
      <form onSubmit={submit} className="lp-settings__form" noValidate>
        <label className="lp-label" htmlFor={`${id}-c`}>{t("panel.settings.campaign")}</label>
        <input id={`${id}-c`} className="lp-input lp-input--mono" value={campaign} onChange={(e) => setCampaign(e.target.value)}
          aria-describedby={`${id}-ch`} autoComplete="off" spellCheck={false} />
        <p className="lp-hint" id={`${id}-ch`}>{t("panel.settings.campaignHint")}</p>
        <label className="lp-label" htmlFor={`${id}-f`}>{t("panel.settings.field")}</label>
        <input id={`${id}-f`} className="lp-input lp-input--mono" value={field} onChange={(e) => setField(e.target.value)}
          aria-describedby={`${id}-fh`} autoComplete="off" spellCheck={false} />
        <p className="lp-hint" id={`${id}-fh`}>{t("panel.settings.fieldHint")}</p>
        <div className="lp-confirm__actions">
          <button type="submit" className="lp-btn lp-btn--quiet" disabled={p.busy}>{t("panel.settings.save")}</button>
          <button type="button" className="lp-btn lp-btn--quiet" onClick={p.onImport} disabled={p.busy || !p.settings.urlField}>
            {t("panel.settings.import")}
          </button>
        </div>
        {p.error && <p className="lp-error" role="alert">{p.error}</p>}
        {p.notice && <p className="lp-notice" role="status">{p.notice}</p>}
      </form>
    </details>
  );
}
