/**
 * Which browser traffic belongs to the embedded third-party video player, not to the site (pure, unit-tested in
 * tests/player-traffic.test.mjs). Two cases:
 *  - anything the player frame requests once its document is loaded (its logging, ads and media calls);
 *  - the player frame's own document load cut short by the test navigating away (WebKit reports it as
 *    "Load request cancelled" or "Frame load interrupted" while the child frame still has no URL). Only such a cut
 *    counts: a refused or failing player document is still a problem.
 */
export interface Traffic {
  url: string; // the request URL
  frameUrl: string; // URL of the frame that made the request
  mainFrameUrl: string;
  inMainFrame: boolean;
  navigation: boolean; // a frame document load
  failure?: string; // errorText of a failed request
}

const under = (url: string, origin: string) => url.startsWith(`${origin}/`);

export function isPlayerTraffic(t: Traffic, playerOrigin: string | null): boolean {
  if (!playerOrigin) return false;
  if (under(t.frameUrl, playerOrigin) && t.frameUrl !== t.mainFrameUrl) return true;
  return !t.inMainFrame && t.navigation && under(t.url, playerOrigin) && /cancel|abort|frame load interrupted/i.test(t.failure ?? "");
}
