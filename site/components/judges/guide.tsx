import type { ReactNode } from "react";
import guide from "@/data/judges.json";

// docs/JUDGES.md as the site shows it (site/data/judges.json, written by scripts/judges-laman.mjs; stale = red test).
type Run = { t: "text" | "strong" | "em" | "code" | "link"; v: string; href?: string };
type Block =
  | { t: "h1" | "h2"; id: string; runs: Run[] }
  | { t: "p"; runs: Run[] }
  | { t: "ol" | "ul"; items: Run[][] }
  | { t: "table"; head: Run[][]; rows: Run[][][] };

const link = "font-semibold underline underline-offset-4";

function Runs({ runs }: { runs: Run[] }): ReactNode {
  return runs.map((r, i) => {
    if (r.t === "strong") return <strong key={i}>{r.v}</strong>;
    if (r.t === "em") return <em key={i}>{r.v}</em>;
    if (r.t === "code") return <code key={i} className="rounded-sm bg-muted px-1 font-mono text-sm break-all">{r.v}</code>;
    if (r.t === "link") {
      // demo links point at this site: keep the visitor on the origin they are on (production or preview)
      const href = r.href!.replace(/^https:\/\/linkproof\.sasateguh\.com/, "");
      return <a key={i} href={href || "/"} className={`${link} inline-flex min-h-touch items-center break-all`}>{r.v}</a>;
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
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>{b.head.map((h, j) => <th key={j} scope="col" className="border-b py-2 pr-4 font-semibold"><Runs runs={h} /></th>)}</tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {b.rows.map((row, j) => (
                      <tr key={j}>{row.map((c, k) => <td key={k} className="border-b py-2 pr-4 align-top"><Runs runs={c} /></td>)}</tr>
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
