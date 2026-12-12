// The launch switch: before `site.publicAt` (kit.config.json) the public sees the waiting page; a preview token opens the
// full site. Pure functions with no imports, so proxy.ts, pages and `node --test` all share them.

/**
 * Paths that are always public, whatever the clock says: the demo fixtures the Jira app checks, the waiting page, and the
 * privacy and support pages that the app listing links to.
 */
export const ALWAYS_OPEN = ["/demo", "/launch", "/privacy", "/support"];
export const WAITING_PATH = "/launch";
export const PREVIEW_COOKIE = "lp_preview";
export const PREVIEW_PARAM = "preview";

/** Server clock. SITE_NOW (ISO time) is a test hook: e2e starts one server before launch and one after. */
export function nowMs(env: Record<string, string | undefined> = process.env): number {
  const forced = env.SITE_NOW ? Date.parse(env.SITE_NOW) : NaN;
  return Number.isFinite(forced) ? forced : Date.now();
}

export function isPublic(publicAt: string, now: number): boolean {
  const at = Date.parse(publicAt);
  // A missing or broken date keeps the site closed: opening early is the mistake that cannot be undone.
  return Number.isFinite(at) && now >= at;
}

/** Constant-time comparison. An empty or missing expected token never matches, so no token = no preview. */
export function tokenMatches(given: string | null | undefined, expected: string | null | undefined): boolean {
  if (!given || !expected || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

const underPath = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

export type Gate =
  | { kind: "open" } // serve what was asked for
  | { kind: "grant"; location: string } // valid ?preview=: set the cookie, redirect to the same URL without the token
  | { kind: "waiting" } // show the waiting page in place of what was asked for
  | { kind: "home" }; // after launch the waiting page has no job: send visitors to /

export function decide(input: {
  pathname: string;
  search: string;
  cookie: string | undefined;
  token: string | undefined;
  publicAt: string;
  now: number;
}): Gate {
  const { pathname, search, cookie, token, publicAt, now } = input;
  const open = isPublic(publicAt, now);
  if (open) return underPath(pathname, WAITING_PATH) ? { kind: "home" } : { kind: "open" };
  if (ALWAYS_OPEN.some((base) => underPath(pathname, base))) return { kind: "open" };

  const params = new URLSearchParams(search);
  if (params.has(PREVIEW_PARAM) && tokenMatches(params.get(PREVIEW_PARAM), token)) {
    params.delete(PREVIEW_PARAM);
    const rest = params.toString();
    return { kind: "grant", location: rest ? `${pathname}?${rest}` : pathname };
  }
  return tokenMatches(cookie, token) ? { kind: "open" } : { kind: "waiting" };
}
