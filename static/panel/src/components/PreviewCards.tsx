// The share card drawn from the page's real tags (engine Report.preview), in three generic styles of our own: a chat
// message, a professional network post, a social feed post. No platform names, logos or colours.
import { useState } from "react";
import type { Preview } from "../../../../engine";
import { useT } from "../i18n";
import { ImageMissing } from "./Icons";

export const STYLES = ["chat", "pro", "feed"] as const;
export type CardStyle = (typeof STYLES)[number];

function Picture({ src, ratio }: { src?: string; ratio: "wide" | "square" }) {
  const t = useT();
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <div className={`lp-card__img lp-card__img--${ratio} lp-card__img--none`}>
        <ImageMissing />
        <span>{t("panel.preview.noImage")}</span>
      </div>
    );
  }
  return <img className={`lp-card__img lp-card__img--${ratio}`} src={src} alt="" loading="lazy" onError={() => setBroken(true)} />;
}

function Card({ style, p }: { style: CardStyle; p: Preview }) {
  const t = useT();
  const title = p.title ?? t("panel.preview.noTitle");
  const big = p.card === "summary_large_image";
  if (style === "chat") {
    return (
      <div className="lp-card lp-card--chat">
        <div className={`lp-chat${big ? " lp-chat--big" : ""}`}>
          <div className="lp-chat__text">
            <span className="lp-card__site">{p.siteName ?? p.host}</span>
            <span className="lp-card__title lp-card__title--link">{title}</span>
            {p.description && <span className="lp-card__desc">{p.description}</span>}
          </div>
          <Picture src={p.image} ratio={big ? "wide" : "square"} />
        </div>
      </div>
    );
  }
  if (style === "pro") {
    return (
      <div className="lp-card lp-card--pro">
        <Picture src={p.image} ratio="wide" />
        <div className="lp-card__body">
          <span className="lp-card__title">{title}</span>
          <span className="lp-card__site">{p.host}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="lp-card lp-card--feed">
      <div className="lp-feed__media">
        <Picture src={p.image} ratio="wide" />
        <span className="lp-feed__host">{p.host}</span>
      </div>
      <span className="lp-card__title lp-card__title--quiet">{title}</span>
    </div>
  );
}

export function PreviewCards({ preview, style, onStyle }: { preview?: Preview; style: CardStyle; onStyle: (s: CardStyle) => void }) {
  const t = useT();
  if (!preview) return <p className="lp-muted">{t("panel.preview.unavailable")}</p>;
  return (
    <div className="lp-preview">
      <div className="lp-seg" role="radiogroup" aria-label={t("panel.preview.styles")}>
        {STYLES.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={s === style} className="lp-seg__opt" onClick={() => onStyle(s)}>
            {t(`panel.preview.style.${s}`)}
          </button>
        ))}
      </div>
      <Card style={style} p={preview} />
    </div>
  );
}
