// Paste a campaign link and add it; the link is checked straight after it is stored. With the sample loaded the field reads
// «Try your own URL» (L6), so a reviewer sees where their own link goes next to the five sample results.
import { useId, useState, type FormEvent } from "react";
import { useT } from "../i18n";

export function AddLink({ onAdd, disabled, label }: { onAdd: (url: string) => Promise<string | undefined>; disabled: boolean; label: string }) {
  const t = useT();
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = await onAdd(value);
    setError(problem);
    if (!problem) setValue("");
  };
  return (
    <form className="lp-add" onSubmit={submit} noValidate>
      <label className="lp-label" htmlFor={id}>{label}</label>
      <div className="lp-add__row">
        <input id={id} className="lp-input lp-input--mono" type="url" inputMode="url" autoComplete="off" spellCheck={false}
          placeholder={t("panel.add.placeholder")} value={value} onChange={(e) => setValue(e.target.value)}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} />
        <button type="submit" className="lp-btn lp-btn--primary" disabled={disabled}>{t("panel.add.button")}</button>
      </div>
      {error && <p className="lp-error" id={`${id}-err`} role="alert">{error}</p>}
    </form>
  );
}
