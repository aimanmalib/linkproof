import type { CSSProperties } from "react";
import { cn } from "cn";
import type { DemoCard } from "@/lib/demo-tags";

type Strings = { from: string; text: string; caption: string; checksLabel: string; pass: string; fail: string; checks: Record<string, string> };

/**
 * The hero object: the real preview card of one demo page (tags read from the served file), as it lands in a chat,
 * with the result of each check stamped beside it. One flat card inside the phone; the checks sit outside the frame.
 */
export function ProofCard({ card, s, url }: { card: DemoCard; s: Strings; url: string }) {
  return (
    <div className="grid items-end gap-6 sm:grid-cols-[minmax(0,calc(var(--spacing)*70))_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,calc(var(--spacing)*70))_minmax(0,1fr)]">
      {/* A phone frame on wider screens; on a phone the visitor already holds one, so the card stands on its own. */}
      <figure className="w-full sm:mx-auto sm:max-w-70">
        <div className="sm:rounded-frame sm:bg-frame sm:p-2 sm:shadow-frame">
          <div className="relative sm:overflow-hidden sm:rounded-screen sm:bg-background">
            <div aria-hidden="true" className="absolute top-2 left-1/2 h-4 w-1/4 -translate-x-1/2 rounded-full bg-frame max-sm:hidden" />
        <div className="flex flex-col justify-end gap-2 text-sm sm:px-4 sm:pt-12 sm:pb-4" data-testid="proof-card">
          <p className="text-xs font-semibold text-muted-foreground">{s.from}</p>
          <div className="rounded-lg rounded-bl-sm border bg-muted p-2.5">
            <p className="leading-snug">{s.text}</p>
            <p className="mt-1 font-mono text-xs break-all underline underline-offset-2">{url}</p>
            <div className="mt-2.5 overflow-hidden rounded-md border bg-background">
              {card.image && (
                // eslint-disable-next-line @next/next/no-img-element -- the card shows the page's own og:image as served
                <img src={new URL(card.image).pathname} alt="" width={1200} height={630} className="block aspect-[1200/630] w-full object-cover" />
              )}
              <div className="p-2.5">
                <p className="text-xs text-muted-foreground">{card.host}</p>
                <p className="mt-0.5 font-semibold leading-snug">{card.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{card.description}</p>
              </div>
            </div>
          </div>
        </div>
          </div>
        </div>
        <figcaption className="mt-3 text-sm font-medium text-muted-foreground sm:text-center">{s.caption}</figcaption>
      </figure>
      <div className="min-w-0">
        <p className="text-sm font-semibold">{s.checksLabel}</p>
        <ul className="mt-3 border-t border-foreground">
          {card.checks.map((check, i) => (
            <li
              key={check.id}
              className="stamp-in flex items-baseline justify-between gap-4 border-b py-2.5"
              style={{ "--i": i } as CSSProperties}
              data-check={check.id}
              data-result={check.pass ? "pass" : "fail"}
            >
              <span>{s.checks[check.id]}</span>
              <span className={cn("shrink-0 font-mono text-sm font-semibold", !check.pass && "text-primary")}>
                {check.pass ? s.pass : s.fail}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
