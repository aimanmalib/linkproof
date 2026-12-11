# Libraries and data the check engine uses

`engine/` has **no runtime dependencies**. Parsers for HTML tags, image headers (PNG, JPEG, GIF, WebP), robots.txt
(RFC 9309) and UTM keys are written for this project. Reference projects (openGraphScraper, metascraper, robots-parser,
google/robotstxt) were used only as a source of behaviour to test against; no code was copied.

| Item | Licence | Used for |
|---|---|---|
| RFC 9309 «Robots Exclusion Protocol» (IETF) | IETF Trust, public standard | group selection, longest match, status rules for robots.txt |
| Fixture pages `site/public/demo/*` (own, fictional brand) | MIT (this repo) | golden files `tests/golden/*.json` |

Dev-only tools (TypeScript, Vitest, esbuild) are listed in `package.json`; all are MIT or Apache-2.0.
