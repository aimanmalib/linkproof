// One link's report, in the RT-P11 order (model.ts SECTIONS): share card + its tags, robots.txt, indexing, status and
// redirect chain, UTM. Each check says what was found and, when it is not a pass, how to fix it.
import type { CheckResult, Report } from "../../../../engine";
import { useT } from "../i18n";
import { sections } from "../model";
import { VerdictIcon } from "./Icons";
import { PreviewCards, type CardStyle } from "./PreviewCards";

function Row({ r, chain }: { r: CheckResult; chain?: Report["chain"] }) {
  const t = useT();
  const params = r.params ?? {};
  return (
    <li className={`lp-check lp-check--${r.verdict}`} data-check={r.id}>
      <VerdictIcon verdict={r.verdict} />
      <div className="lp-check__body">
        <p className="lp-check__head">
          <span className="lp-check__name">{t(`check.${r.id}`)}</span>
          <span className="lp-check__verdict">{t(`verdict.${r.verdict}`)}</span>
        </p>
        <p className="lp-check__reason">{t(r.reason, params)}</p>
        {r.fix && (
          <p className="lp-check__fix">
            <span className="lp-check__fixlabel">{t("panel.fix")}</span> {t(r.fix, params)}
          </p>
        )}
        {chain && chain.length > 1 && (
          <ol className="lp-chain" aria-label={t("panel.chain")}>
            {chain.map((hop, i) => (
              <li key={i}>
                <span className="lp-chain__status">{hop.status}</span> <span className="lp-chain__url">{hop.url}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </li>
  );
}

export function Results({ report, style, onStyle }: { report: Report; style: CardStyle; onStyle: (s: CardStyle) => void }) {
  const t = useT();
  return (
    <div className="lp-results">
      {sections(report).map((s) =>
        s.key === "preview" ? (
          <section key={s.key} className="lp-section" aria-label={t("panel.section.preview")}>
            <h3 className="lp-section__title">{t("panel.section.preview")}</h3>
            <PreviewCards preview={report.preview} style={style} onStyle={onStyle} />
            {s.results.length > 0 && <ul className="lp-checks">{s.results.map((r) => <Row key={r.id} r={r} />)}</ul>}
          </section>
        ) : (
          <ul key={s.key} className="lp-checks">
            {s.results.map((r) => <Row key={r.id} r={r} chain={r.id === "http-status" ? report.chain : undefined} />)}
          </ul>
        ),
      )}
    </div>
  );
}
