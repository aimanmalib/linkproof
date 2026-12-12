import type { ReactNode } from "react";
import guide from "@/data/judges.json";
import { pathParts } from "@/lib/path-parts";

// docs/JUDGES.md as the site shows it (site/data/judges.json, written by scripts/judges-laman.mjs; stale = red test).
type Run = { t: "text" | "strong" | "em" | "code" | "link"; v: string; href?: string };
type Block =
  | { t: "h1" | "h2"; id: string; runs: Run[] }
  | { t: "p"; runs: Run[] }
  | { t: "ol" | "ul"; items: Run[][] }
  | { t: "table"; head: Run[][]; rows: Run[][][] };

const link = "font-semibold underline underline-offset-4";

function Runs({ runs, inTable = false }: { runs: Run[]; inTable?: boolean }): ReactNode {
  return runs.map((r, i) => {
    if (r.t === "strong") return <strong key={i}>{r.v}</strong>;
    if (r.t === "em") return <em key={i}>{r.v}</em>;
    if (r.t === "code") return <code key={i} className="rounded-sm bg-muted px-1 font-mono text-sm break-all">{r.v}</code>;
    if (r.t === "link") {
      // demo links point at this site: keep the visitor on the origin they are on (production or preview)
      const href = r.href!.replace(/^https:\/\/linkproof\.sasateguh\.com/, "");
      // in a table the host is noise (every demo lives here) and the longest word: show the path, keep the full URL in prose
      const text = inTable && href !== r.href ? r.v.replace(new URL(r.href!).host, "") : r.v;
      if (!inTable) return <a key={i} href={href || "/"} className={`${link} inline-flex min-h-touch items-center break-all`}>{text}</a>;
      // a path may break after a slash, never inside a segment (/demo/ + robots-blocked at 320 px)
      const parts = pathParts(text);
      return (
        <a key={i} href={href || "/"} className={`${link} inline-block min-h-touch py-3`}>
          {parts.map((part, j) => <span key={j}>{j > 0 && <wbr />}<span className="whitespace-nowrap">{part}</span></span>)}
        </a>
      );
    }
    return r.v;
  });
}

/** The guide minus its own title (the page has one). */
export function JudgeGuide() {
  const blocks = (guide.blocks as Block[]).filter((b) => b.t !== "h1");
  return (
    <div className="max-w-prose wrap-anywhere" data-testid="judge-guide">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return <h2 key={i} id={b.id} className="mt-12 scroll-mt-4 text-3xl font-bold tracking-display"><Runs runs={b.runs} /></h2>;
          case "p":
            return <p key={i} className="mt-4"><Runs runs={b.runs} /></p>;
          case "ol":
          case "ul": {
            const List = b.t;
            return (
              <List key={i} className={`mt-4 space-y-3 pl-6 ${b.t === "ol" ? "list-decimal" : "list-disc"} marker:font-mono marker:text-sm`}>
                {b.items.map((item, j) => <li key={j} className="pl-1"><Runs runs={item} /></li>)}
              </List>
            );
          }
          case "table":
            return (
              <div key={i} className="mt-6 max-w-full overflow-x-auto border-t border-foreground" role="region" aria-label={b.head.map((h) => h.map((r) => r.v).join("")).join(", ")} tabIndex={0}>
                {/* Cells wrap between words, never inside one (the guide wraps anywhere, which turned "Result" into R/e/s/ul/t at
                    390 px); what still does not fit scrolls sideways inside the region. */}
                <table className="w-full text-left text-sm wrap-normal [&_a]:break-normal">
                  <thead>
                    <tr>{b.head.map((h, j) => <th key={j} scope="col" className="border-b py-2 pr-3 align-bottom font-semibold last:pr-0"><Runs runs={h} inTable /></th>)}</tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {b.rows.map((row, j) => (
                      <tr key={j}>{row.map((c, k) => <td key={k} className="border-b py-2 pr-3 align-baseline last:pr-0"><Runs runs={c} inTable /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
