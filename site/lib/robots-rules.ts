// robots.txt rules, kept pure so `node --test` can check them with an RFC 9309 matcher (tests/robots.test.mjs).
// Preview bots get their own group: everything allowed except the one demo page that exists to be blocked.
// RFC 9309 picks the LONGEST matching rule, so `Disallow: /demo/robots-blocked` beats `Allow: /demo/` and `Allow: /`.

export type RobotsRule = { userAgent: string | string[]; allow?: string | string[]; disallow?: string | string[] };

export function robotsRules(demo: { base: string; previewBots: string[] }): RobotsRule[] {
  return [
    { userAgent: "*", allow: "/", disallow: ["/dev", "/share-card"] },
    { userAgent: demo.previewBots, allow: ["/", `${demo.base}/`], disallow: [`${demo.base}/robots-blocked`] },
  ];
}
