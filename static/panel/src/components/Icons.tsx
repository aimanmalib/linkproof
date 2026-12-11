// Drawn icons, one stroke weight (1.75 on a 16 grid), colour from the parent via currentColor. Decorative: aria-hidden;
// the text next to each icon carries the meaning.
import type { ReactNode } from "react";
import type { Verdict } from "../../../../engine";

const Svg = ({ children, size = 16 }: { children: ReactNode; size?: number }) => (
  <svg className="lp-icon" width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const VerdictIcon = ({ verdict }: { verdict: Verdict | "unchecked" | "checking" }) => (
  <span className={`lp-mark lp-mark--${verdict}`}>
    <Svg>
      {verdict === "pass" && (<><circle cx="8" cy="8" r="6.25" /><path d="M5.3 8.2l1.8 1.8 3.6-3.8" /></>)}
      {verdict === "warn" && (<><path d="M8 2.2l6 10.6H2L8 2.2z" /><path d="M8 6.6v2.7" /><path d="M8 11.3v.01" /></>)}
      {verdict === "fail" && (<><circle cx="8" cy="8" r="6.25" /><path d="M5.9 5.9l4.2 4.2M10.1 5.9l-4.2 4.2" /></>)}
      {verdict === "unchecked" && <circle cx="8" cy="8" r="6.25" strokeDasharray="2.4 2.2" />}
      {verdict === "checking" && <path d="M8 1.75a6.25 6.25 0 1 1-6.25 6.25" />}
    </Svg>
  </span>
);

export const RecheckIcon = () => (
  <Svg>
    <path d="M13.3 7.2A5.3 5.3 0 0 0 3.6 4.6" />
    <path d="M3.3 2.2v2.7H6" />
    <path d="M2.7 8.8a5.3 5.3 0 0 0 9.7 2.6" />
    <path d="M12.7 13.8v-2.7H10" />
  </Svg>
);

export const RemoveIcon = () => (
  <Svg>
    <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
  </Svg>
);

export const Chevron = () => (
  <Svg size={14}>
    <path d="M6 4l4 4-4 4" />
  </Svg>
);

export const ImageMissing = () => (
  <Svg size={20}>
    <rect x="2" y="3" width="12" height="10" rx="1.5" />
    <path d="M2.5 12.5l11-9" />
  </Svg>
);

/** Linkproof mark: corner of a preview card with a check stamp on it (same idea as the site's mark, drawn for 16 px). */
export const BrandMark = () => (
  <svg className="lp-brand" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
    <rect x="1.5" y="3" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M1.5 7.5h12" stroke="currentColor" strokeWidth="1.6" />
    <circle className="lp-brand__stamp" cx="13.5" cy="4.5" r="3.5" />
  </svg>
);
