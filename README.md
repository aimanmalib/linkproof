<p align="center"><img src="docs/readme/logo.png" width="112" height="112" alt="Linkproof logo"></p>

<h1 align="center">Linkproof</h1>

<p align="center"><a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-181818" alt="License: MIT"></a> <img src="https://img.shields.io/badge/Atlassian%20Forge-Jira%20app-181818" alt="Atlassian Forge Jira app"> <img src="https://img.shields.io/badge/Codegeist%202026-Apps%20for%20Business%20Teams-ff2f00" alt="Codegeist 2026: Apps for Business Teams"></p>

<p align="center"><b>Check campaign links on a Jira work item before launch.</b> · <i>Semak pautan kempen pada work item Jira sebelum pelancaran.</i><br>
<a href="https://youtu.be/pxm0ZPPHPS0"><b>▶︎ demo video, 150 s</b></a> · <a href="https://linkproof.sasateguh.com">live demo</a> · <a href="https://linkproof.sasateguh.com/demo/">demo pages</a> · <a href="docs/JUDGES.md">guide for judges</a> · <a href="docs/deck.pdf">slides</a> · <a href="README.ms.md">Bahasa Melayu</a><br>
Built in Malaysia by <a href="https://aimanmalib.com">Aiman Malib</a> · <a href="https://sasateguh.com">Sasa Teguh</a></p>

On 19 live public pages we own, Linkproof flagged 10 with a failing check; the slowest answered in 2.1 s.

<p align="center"><img src="docs/readme/project-page.png" width="860" alt="Linkproof project page: every work item with campaign links and the last result of each link"></p>

Linkproof is a Jira app for marketing teams, built for **Codegeist 2026** (category Apps for Business Teams). Paste the campaign
links on the launch work item and Linkproof shows the share card people will see, then catches what quietly breaks it.

## Judging quick start

**Judges:** follow [`docs/JUDGES.md`](docs/JUDGES.md) (about 10 minutes). Open the install link on the submission page, choose your
Jira site, open a task, click **Linkproof** under the title and click **Load sample**. Five fictional demo pages, one per kind of
problem, are checked at once; the guide lists the numbers you should see.

The demo pages are public: [linkproof.sasateguh.com/demo/](https://linkproof.sasateguh.com/demo/).

## The problem

A campaign goes out, and the link people paste into a chat shows no picture, or the landing page is still marked `noindex` from
staging, or robots.txt turns the preview bots away, or a typo in `utm_source` sends every click to the wrong report. Nobody sees
it before launch because nobody opens the page the way a preview bot does. The person who finds out is usually the one who posted
the link, after it has gone out.

## What Linkproof does

Linkproof fetches each link the way a preview bot would and runs seven checks, all inside Jira on the work item where the launch is
planned. It draws the share card from the page's own tags in three generic styles (chat, professional, social feed), gives each
failing check a reason and a fix, and turns the failures into sub-tasks you confirm first. The work item carries one status
(**Ready to launch** or **Fix before launch**), and the project page lists every link with its last result.

<p align="center"><img src="docs/readme/panel-robots.png" width="420" alt="Linkproof panel on a work item: share card and seven checks, robots.txt blocks the preview bots"> <img src="docs/readme/panel-dark.png" width="300" alt="Linkproof panel in the dark theme: social feed card, every check passed"></p>

**Isn't this a site checker?** A site checker audits a whole site for search. Linkproof answers one question for one launch: will
this link look right when people share it, and will its clicks land in the right report? It reads robots.txt separately for each
preview bot with the RFC 9309 longest-match rules, checks that the card image loads with a type, size and dimensions a preview can
show, and checks the UTM keys against the campaign on the work item. The answer stays on the work item: a failing link can hold
the launch transition through the workflow validator, each failure becomes a fix task that sends you back to re-check, and agents
get the same check through the `check_link` MCP tool.

## Features

| Check | What it catches |
|---|---|
| Page status and redirects | Error pages, timeouts, redirect chains longer than the limit, `http` links, responses that are not a web page |
| Preview title and description | Missing or overlong `og:title` / `og:description` (falls back to `<title>` and meta description) |
| Preview image | No `og:image`, an image that does not load, is too small, too heavy or of a type the card cannot show |
| Card type | Missing or unknown `twitter:card` |
| Search indexing | `noindex` or `none` in the page's robots meta tag or in the `X-Robots-Tag` header |
| robots.txt and preview bots | robots.txt rules (RFC 9309) that block the preview bots from this path |
| UTM tags | Missing `utm_source`, `utm_medium` or `utm_campaign`, empty values, likely typos such as `utm_sorce` |

Every threshold and list (time limit, body size, redirect limit, preview bot names, UTM keys) lives in
[`config/checks.json`](config/checks.json); the code reads it and holds no values. [`docs/CHECKS.md`](docs/CHECKS.md) is generated
from that file.

Also in the app:

- **Fix tasks:** one sub-task per failing check, listed first and created only when you confirm; asking again creates none.
- **Project page:** every work item with campaign links, one row per link, filtered by failing, warning, unchecked or passing.
- **Workflow validator:** *Linkproof: no failing campaign links* can hold the launch transition while a link fails (needs a Jira
  admin; it reads stored results and runs no check of its own).
- **Rovo agent and MCP tool:** ask the agent *Is this link ready to share?* or which work items are not ready; the same check is
  exposed to other agents as the `check_link` tool through the `rovo:mcp` module, described in [`skill.md`](skill.md). Optional:
  nothing in the panel needs Rovo.
- **English and Bahasa Melayu** in the panel, project page and site, light and dark Jira themes.

## Run it from source

Needs Node 22 and the Forge CLI (a devDependency here).

```bash
git clone https://github.com/aimanmalib/linkproof.git && cd linkproof
npm ci
npm run bina                      # esbuild: resolvers to dist/, Custom UI to static/*/build
npx forge register "Linkproof"    # once, in your own Developer Space
npx forge deploy -e development
npx forge install -e development  # choose your Jira site
```

The check engine runs without Forge too: `npx vitest run tests/engine-demo.test.ts` runs it over the five demo pages and compares
the result with the golden files in `tests/golden/`.

## How it is built

- `engine/` is plain TypeScript with no Forge import. The HTTP fetcher is injected, so the same engine runs in the Forge resolver,
  in the tests and on the site's own checker.
- `src/` holds the Forge resolvers (panel, project page, Rovo actions, MCP tool, validator); `static/` holds the Custom UI built with
  esbuild. Colours come from the Jira design tokens, so the panel follows the site's light or dark theme.
- Stored results live in Forge storage on the customer's site. Linkproof sends them nowhere else: no analytics and no
  third-party service.
- Sources for platform limits are in [`docs/SOURCES.md`](docs/SOURCES.md).

## Judging criteria: where to look

| Criterion | Where to see it |
|---|---|
| Technological Implementation | Seven checks over real HTTP with guards and limits (`engine/`), robots.txt matching per RFC 9309, fix tasks that are never duplicated, a workflow validator, a Rovo agent and MCP tool; tests below |
| Design | The panel in light and dark Jira themes, three card styles, the project page |
| Potential Impact | Real pages: 10 of 19 live pages we own failed a check ([`docs/TEST-RESULTS.md`](docs/TEST-RESULTS.md) «Real pages»); home pages of popular public sites: 177 of 384 failed a check («Public pages») |
| Innovation/Idea | The launch check sits on the work item where the launch is planned, and failures become work in the same project |
| Presentation | The [demo video](https://youtu.be/pxm0ZPPHPS0) (150 s, also on the submission page), [slides](docs/deck.pdf), [`docs/JUDGES.md`](docs/JUDGES.md) |

## Tests and results

- `bash scripts/gerbang-ujian.sh` is the full gate: `npm ci`, `tsc --noEmit`, vitest, the i18n key check, a manifest check, and the
  site's build with Playwright end-to-end tests in WebKit and Chromium. It runs in CI (`.depot/workflows/gerbang.yml`) before
  every release of the app or the site.
- The engine's unit tests: `npx vitest run tests/engine-*.test.ts` (108 tests in 10 files pass on 12 Dec 2026).
- Golden files: each of the five demo pages has its expected result in `tests/golden/`; `docs/JUDGES.md` «Numbers you should see»
  is generated from them, and a stale copy fails the tests.
- Real pages, run on 12 Dec 2026 with the same engine:

  On 19 live public pages we own, Linkproof flagged 10 with a failing check (10 × Search indexing, 3 × robots.txt and preview bots, 2 × Preview image); each page was answered in at most 2.1 s (median 0.5 s, limit 10.0 s).

  The table per page is in [`docs/TEST-RESULTS.md`](docs/TEST-RESULTS.md) «Real pages», generated by
  `node scripts/korpus.mjs --run --write`; raw results are in `docs/bukti/korpus/`.
- Home pages of popular public sites, run on 19 Dec 2026 with the same engine (a seeded sample from an openly licensed list;
  no site is named):

  On the home pages of 384 popular public sites, Linkproof found at least one failing check on 177 (46%), most often Preview image (173) and Preview title and description (11).

  Totals per check are in [`docs/TEST-RESULTS.md`](docs/TEST-RESULTS.md) «Public pages»; raw results (rank and URL hash only) are in
  `docs/bukti/korpus-awam/`.

## Limits

- Linkproof reads the HTML the server sends. It does not run the page's scripts, so tags that only appear after JavaScript runs
  are reported as missing.
- Only `http` and `https` links. IP literals, `localhost` and internal host names are refused.
- The share card is drawn from the page's tags in three generic styles. It is close to what chat and social apps show, not a copy
  of any one of them; each app has its own cropping and caching.
- Thresholds such as the 10 s time limit and the 1200 × 630 large image size are defaults, labelled as such in
  [`docs/CHECKS.md`](docs/CHECKS.md), and can be changed in `config/checks.json`.
- A preview bot's own cache can keep an old card after the page is fixed. Linkproof checks the page now; it cannot clear another
  service's cache.
- Rovo answers depend on the site having Rovo. Without it, the panel, project page, fix tasks and validator work the same.

## Documentation

| File | What it holds |
|---|---|
| [`docs/JUDGES.md`](docs/JUDGES.md) | Step-by-step guide for judges with the expected numbers |
| [`docs/CHECKS.md`](docs/CHECKS.md) | Every check, threshold and message (generated) |
| [`docs/TEST-RESULTS.md`](docs/TEST-RESULTS.md) | Installations, demo links on two sites, real pages |
| [`skill.md`](skill.md) | The MCP tool for other agents |
| [`SECURITY.md`](SECURITY.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`CHANGELOG`](docs/CHANGELOG.md) | Project files |

## Work with Sasa Teguh

I built this project. I run [Sasa Teguh](https://sasateguh.com), a studio in Malaysia that builds websites found on Google and in AI answers, and sets up systems like this one for businesses.

[Book a call](https://sasateguh.com/book) · hello@sasateguh.com · [More from Sasa Teguh](https://github.com/sasateguh)

## License

[MIT](LICENSE). The demo pages use a fictional brand.
