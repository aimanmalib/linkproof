import { NextResponse, type NextRequest } from "next/server";
import kit from "@/kit.config.json";
import { PREVIEW_COOKIE, WAITING_PATH, decide, nowMs } from "@/lib/launch";

// Pages carry `no-transform` so a CDN in front (Cloudflare) does not inject its own analytics script into the HTML.
// no-transform also stops the CDN compressing, so the origin must compress: see deploy/route.traefik.tmpl.yaml.
const CACHE = "private, no-cache, no-store, max-age=0, must-revalidate, no-transform";
const DAY_SECONDS = 60 * 60 * 24;

// The clock is read on every request, so the site opens at `site.publicAt` without a redeploy.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const gate = decide({
    pathname,
    search,
    cookie: request.cookies.get(PREVIEW_COOKIE)?.value,
    token: process.env.PREVIEW_TOKEN,
    publicAt: kit.site.publicAt,
    now: nowMs(),
  });

  let response: NextResponse;
  if (gate.kind === "grant") {
    response = NextResponse.redirect(new URL(gate.location, request.url), 303);
    const https = request.headers.get("x-forwarded-proto") === "https" || request.nextUrl.protocol === "https:";
    response.cookies.set(PREVIEW_COOKIE, process.env.PREVIEW_TOKEN ?? "", {
      httpOnly: true,
      secure: https,
      sameSite: "lax",
      path: "/",
      maxAge: kit.site.previewCookieDays * DAY_SECONDS,
    });
  } else if (gate.kind === "home") {
    response = NextResponse.redirect(new URL("/", request.url), 307);
  } else if (gate.kind === "waiting") {
    response = NextResponse.rewrite(new URL(WAITING_PATH, request.url));
    response.headers.set("X-Robots-Tag", "noindex");
  } else {
    response = NextResponse.next();
  }
  response.headers.set("Cache-Control", CACHE);
  return response;
}

export const config = {
  // pages only: skip Next internals, the static /demo/ fixtures and anything with a file extension (fonts, images, icons)
  matcher: ["/((?!_next/|demo/|demo$|.*\\..*).*)"],
};
