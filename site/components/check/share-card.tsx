"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import type { Preview } from "@/lib/engine/linkproof-engine.min.js";

// The share card drawn from the page's real tags (engine Report.preview), in the Jira panel's three generic styles: a chat
// message, a professional network post, a social feed post. Our own shapes; no platform names, logos or colours.
export const CARD_STYLES = ["chat", "pro", "feed"] as const;
export type CardStyle = (typeof CARD_STYLES)[number];
type Words = { noImage: string; noTitle: string };

/** The page's og:image, read from this origin (the demo pages live on this site, so the path is enough). */
const sameOrigin = (src: string) => (URL.canParse(src) ? new URL(src).pathname : src);

function Picture({ src, wide, words }: { src?: string; wide: boolean; words: Words }) {
  const [broken, setBroken] = useState(false);
  const shape = wide ? "aspect-[1200/630] w-full" : "aspect-square w-24 shrink-0";
  if (!src || broken) {
    return (
      <div className={`${shape} flex flex-col items-center justify-center gap-1 bg-accent text-xs font-semibold`} data-testid="card-no-image">
        <ImageOff aria-hidden="true" className="size-5" strokeWidth={1.75} />
        <span>{words.noImage}</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- the card shows the page's own og:image as served
  return <img src={sameOrigin(src)} alt="" width={1200} height={630} className={`${shape} block object-cover`} onError={() => setBroken(true)} />;
}

export function ShareCard({ preview, style, words }: { preview: Preview; style: CardStyle; words: Words }) {
  const title = preview.title ?? words.noTitle;
  const big = preview.card === "summary_large_image";
  if (style === "chat") {
    return (
      <div className="rounded-lg rounded-bl-sm border bg-muted p-2.5" data-style="chat">
        <div className={big ? "flex flex-col gap-2" : "flex items-start gap-3"}>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold">{preview.siteName ?? preview.host}</p>
            <p className="mt-0.5 font-semibold leading-snug underline underline-offset-2">{title}</p>
            {preview.description && <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{preview.description}</p>}
          </div>
          <div className="overflow-hidden rounded-md">
            <Picture src={preview.image} wide={big} words={words} />
          </div>
        </div>
      </div>
    );
  }
  if (style === "pro") {
    return (
      <div className="overflow-hidden rounded-md border bg-background" data-style="pro">
        <Picture src={preview.image} wide words={words} />
        <div className="border-t bg-muted p-3">
          <p className="font-semibold leading-snug">{title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{preview.host}</p>
        </div>
      </div>
    );
  }
  return (
    <div data-style="feed">
      <div className="relative overflow-hidden rounded-xl border">
        <Picture src={preview.image} wide words={words} />
        <span className="absolute bottom-2 left-2 rounded-sm bg-foreground px-1.5 py-0.5 text-xs text-background">{preview.host}</span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{title}</p>
    </div>
  );
}
