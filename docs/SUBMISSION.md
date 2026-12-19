# Linkproof: submission text (Codegeist 2026)

Field by field for the submission form, in form order. Copy the text under each heading as it is. Checked by
`tests/submission.test.ts` (field limits, the measured sentence, the testing first line, no placeholders).

Values that exist only after an owner-lane step are listed in [Filled at submit time](#filled-at-submit-time); everything else is
final.

## Project name

Linkproof: launch checks for campaign links in Jira

## Elevator pitch

Linkproof checks your campaign link from the Jira work item: the preview card people will see, the noindex you forgot, and the UTM typo, before launch.

## About the project

<!-- about:start -->
## Inspiration

A campaign goes out and the link people paste into a chat shows no picture. Or the landing page is still marked `noindex` from
staging, or robots.txt turns the preview bots away, or a typo in `utm_source` sends every click to the wrong report. Nobody sees it
before launch, because nobody opens the page the way a preview bot does. The launch itself is planned in Jira, so that is where the
check belongs.

## What it does

Paste the campaign links on the launch work item. Linkproof fetches each one the way a preview bot would and runs seven checks:

- page status and the redirect chain;
- preview title and description (`og:title`, `og:description`);
- preview image (absolute `https`, loads, image type, size and dimensions);
- card type (`twitter:card`);
- search indexing (`noindex` in the robots meta tag or the `X-Robots-Tag` header);
- robots.txt rules that block the preview bots from this path, with longest-match rules from RFC 9309;
- UTM tags (required keys, lower case, likely typos such as `utm_sorce`, campaign value matching the work item).

It draws the share card from the page's own tags in three generic styles (chat, professional network, social feed) and gives every
failing check a reason and a fix. **Create fix tasks** lists one sub-task per failing check and creates them only after you confirm;
asking again creates none. The work item carries one status, **Ready to launch** or **Fix before launch**, and the project page lists
every link in the project with its last result.

Optional parts: a workflow validator that can hold the launch transition while a link fails, a Rovo agent that answers *Is this
link ready to share?*, and the same check exposed to other agents as the `check_link` tool through `rovo:mcp`.

On 19 live public pages we own, Linkproof flagged 10 with a failing check (10 × Search indexing, 3 × robots.txt and preview bots, 2 × Preview image); each page was answered in at most 2.1 s (median 0.5 s, limit 10.0 s). On the home pages of 384 popular public sites, Linkproof found at least one failing check on 177 (46%), most often Preview image (173) and Preview title and description (11).

**Isn't this a site checker?** A site checker audits a whole site for search. Linkproof answers one question for one launch: will
this link look right when people share it, and will its clicks land in the right report? It reads robots.txt separately for each
preview bot with the RFC 9309 longest-match rules, checks that the card image loads with a type, size and dimensions a preview can
show, and checks the UTM keys against the campaign on the work item. The answer stays on the work item: a failing link can hold
the launch transition through the workflow validator, each failure becomes a fix task that sends you back to re-check, and agents
get the same check through the `check_link` MCP tool.

## How we built it

- `engine/` is plain TypeScript with no Forge import and an injected HTTP fetcher. The same engine runs in the Forge resolver, in
  the unit tests and on the site's own checker.
- Forge resolvers in `src/`, Custom UI (React) in `static/`, built with esbuild. Colours come from the Jira design tokens, so the
  panel follows the site's light or dark theme.
- Every threshold and list (time limit, body size, redirect limit, preview bot names, UTM keys) lives in `config/checks.json`; the
  code reads it and holds no values. The check reference is generated from that file.
- Results stay in Forge storage on the customer's site. No analytics, no third-party service.
- Five fictional demo pages, one per kind of problem, have golden files; the guide for judges takes its numbers from them, and a
  stale copy fails the tests. English and Bahasa Melayu in the app and on the site.

## Challenges we ran into

- The Forge egress proxy refuses `http://` links, and `Response.url` is the proxy's URL, not the page's. Linkproof follows every
  redirect by hand (`redirect: "manual"`), checks each hop again, and reports an `http` link as an insecure link with its `https`
  result next to it.
- The UI has a short time limit per call, so the panel checks one link per resolver call and stops reading a page body at the
  configured size.
- Drawing a card that is close to what chat and social apps show without copying any of them, and without any platform's name or
  logo.

## Accomplishments that we're proud of

- One engine, with no Forge code in it, runs in the Jira panel, in the tests and on the public site.
- robots.txt matching follows RFC 9309 (longest match, `Allow` wins a tie, a 5xx robots.txt blocks everything).
- Fix tasks are never duplicated, and **Remove sample** names everything it deletes before it deletes it.
- Measured on real pages, not only the demo ones (the sentence above).

## What we learned

A page can look fine in a browser and still fail every share: the preview bots see only the HTML the server sends, the robots.txt
rules for their own names and the headers. Checking those three is quick; nobody does it by hand before each launch.

## What's next

- A Confluence macro for launch pages that list several links.
- Scheduled re-checks, at most once an hour, of links on work items that are not yet launched.
- More preview bot names and card sizes, added in `config/checks.json` without code changes.

## Limits

- Linkproof reads the HTML the server sends. It does not run the page's scripts, so tags that only appear after JavaScript runs
  are reported as missing.
- Only `http` and `https` links. IP literals, `localhost` and internal host names are refused.
- The share card is close to what chat and social apps show, not a copy of any one of them; each app crops and caches in its own
  way, and Linkproof cannot clear another service's cache.
- Thresholds such as the 10 s time limit and the 1200 × 630 large image size are defaults, labelled as such, and can be changed.
- Rovo answers need Rovo on the site. Without it, the panel, project page, fix tasks and validator work the same.
## Best app with Atlassian MCP

Linkproof exposes its link check to any MCP client through the Forge `rovo:mcp` module. The server has one tool, `check_link`: it
takes one public web address and returns the same seven checks the Jira panel runs (preview title and description, preview image,
card type, robots.txt and preview bots, search indexing, page status and redirects, UTM tags), each with a fix. The tool only reads: it stores nothing and changes
nothing in Jira, and calls run with the signed-in user's permissions on the chosen site. How to connect and call it is in
the [judge guide](https://linkproof.sasateguh.com/judges#optional-mcp-client), so an agent outside Jira can ask whether a campaign link
is ready to share before anyone posts it.

## For judges: criteria and evidence

- **Technological Implementation:** seven checks over real HTTP with guards and limits, robots.txt matching per RFC 9309, fix
  tasks that are never duplicated, a workflow validator, a Rovo agent and an MCP tool; the results to expect are in the
  [judge guide](https://linkproof.sasateguh.com/judges#numbers-you-should-see).
- **Design:** the panel in light and dark Jira themes, three card styles and the project page, on the [site](https://linkproof.sasateguh.com/).
- **Potential Impact:** the measured results in «What it does» (pages we own, and home pages of popular public sites); the same check code runs on the five demo pages
  in the [site's checker](https://linkproof.sasateguh.com/#check).
- **Innovation/Idea:** the launch check sits on the work item where the launch is planned, and failures become work in the same
  project ([steps](https://linkproof.sasateguh.com/judges#steps)).
- **Presentation:** the demo video on this page and the [judge guide](https://linkproof.sasateguh.com/judges).
<!-- about:end -->

## Built with

atlassian-forge, jira, rovo, custom-ui, typescript, react

## Try it out

- https://linkproof.sasateguh.com
- https://linkproof.sasateguh.com/demo/
- https://linkproof.sasateguh.com/judges

## Image gallery

Real captures of the app, in this order (captions to paste with each image):

| File | Caption |
|---|---|
| `docs/readme/project-page.png` | The project page: every work item with campaign links, one row per link with its last result. |
| `docs/readme/panel-robots.png` | The panel on a work item: the share card and seven checks; robots.txt blocks the preview bots from this page. |
| `docs/bukti/l6/sample-640-light-en-confirm.png` | Fix tasks created for the four failing links, and Remove sample listing everything it will delete. |
| `docs/readme/panel-dark.png` | The panel in the dark Jira theme: social feed card, every check passed. |
| `docs/bukti/l5/panel-chromium-640-light-en-good-pro.png` | The same page as a professional network card. |
| `docs/bukti/w2h/w2h-check-desktop.png` | The site's own checker runs the same engine on any public link. |

## Testing instructions

Site needed: Jira only. Rovo is optional and not needed for any step below.

1. Open the install link, choose your Jira site and accept.
2. Open a task or story (not a sub-task) and click **Linkproof** under the title.
3. Click **Load sample**: five fictional demo pages, one per kind of problem, are added and checked at once. Expected: **Fix before
   launch**, 5 of 5 links checked, 4 failing; the good page passes 7 of 7, each other page fails one check.
4. Open a failing link to see the share card (three styles) and the reason and fix for each check.
5. Click **Create fix tasks**: 4 sub-tasks are listed and created after you confirm; asking again creates none.
6. Open **Linkproof** in the project sidebar (under Apps) for the project page.
7. Paste any public `https` link in **Try your own URL**: answered within 10 s (default limit, configurable) or a clear error.
8. **Remove sample** removes the five links, their results and the sample fix sub-tasks.

Optional: the Rovo agent **Linkproof** and the workflow validator **Linkproof: no failing campaign links** (needs a Jira admin).
Full guide with the expected numbers: https://linkproof.sasateguh.com/judges

## App ID

ari:cloud:ecosystem::app/bb68df2b-974f-4c15-90fd-6b73471858ca

## Main technology requirement

- **Forge:** Custom UI for the work item panel and the project page, resolver functions for the checks, Forge storage for links and
  results, backend egress to fetch the public pages being checked.
- **Jira:** `jira:issuePanel` on the work item, `jira:projectPage` for the project overview, a work item property for the status,
  sub-tasks created as fix tasks, and `jira:workflowValidator` to hold the launch transition.
- **Rovo:** a `rovo:agent` with two read-only actions (`check-link`, `campaign-status`), and `rovo:mcp` exposing the `check_link`
  tool to other agents.

## Category

Apps for Business Teams

## Why this track

Marketing teams plan a launch in Jira, but the link they share is checked by hand, if at all. Linkproof puts that check on the
launch work item and turns each failure into a task for the same team, before anyone outside sees the link.

## Bonus prize

Chosen: **Best app with Atlassian MCP**. Write-up: end of About (the form has no write-up field).

The choice follows this rule, applied again on Mon 21 Dec 2026 12:00 MYT:

1. A Marketplace review ticket link exists (`docs/bukti/marketplace-tiket.txt`) → **Best Marketplace published app**.
2. Otherwise → **Best app with Atlassian MCP**, with the external MCP client call as evidence.

A change of choice rewrites the bonus heading at the end of About too. The backup write-up below is not pasted.

### Bonus prize write-up: Best Marketplace published app (backup)

Linkproof was submitted for listing on the Marketplace from the same code as the copy judges install; the review ticket is linked
below. It runs on Forge with no paid service and keeps all data on the customer's site.

## Forge experience

Smooth: Custom UI with the design tokens gave light and dark Jira themes almost for free, and Forge storage kept every result on
the customer's site without a database of our own. Hard: the egress proxy refuses `http://` and returns its own URL as
`Response.url`, so redirects had to be followed by hand, and `forge lint` needs a login once the manifest has an app id, so our CI
validates the manifest against the published schema instead. One suggestion: document the proxy's behaviour for redirects and
plain `http`, and let the manifest schema accept the `app.rovo` block before it becomes required.

## Which AI tools have you leveraged while working on this project?

Claude Code (code and tests). ElevenLabs (voice-over).

## Submitter

- Submitter Type: Individual
- Country of residence: Malaysia
- Canada: N/A
- Organization: N/A

## Start date

11 Dec 2026 (first commit). New project.

## Survey

- Skill with Forge after the hackathon: A lot
- Likely to build on Forge again: Likely

## Eligibility checkboxes

The submit step ticks all four. Three sit on the project form and the fourth on the final step before Submit. The entrant is a
single individual resident in Malaysia, and Malaysia is not on the list of excluded places in the Official Rules.

- [x] I, and, if applicable, all of my teammates, are at least the age of majority where I reside (e.g. 18 in the US).
- [x] I, and, if applicable, all of my teammates, are from an eligible jurisdiction to compete.
- [x] I, and, if applicable, all of my teammates, are not employees, representatives nor agents of the Promotion Entities of this hackathon (sponsor, administrator. or any affiliates).
- [x] I, and all of my team members, have read and agree to be bound by the Official Rules and the Devpost Terms of Service.

## Filled at submit time

| Field | Value comes from |
|---|---|
| Demo video URL | The public YouTube link once the video is uploaded (`video/demo.mp4`); also set in `site/kit.config.json` `video` |
| Installation link | The Sharing link of the app judges install (App ID above): the value of `site/kit.config.json` `install` (set 13 Dec 2026) |
| Bonus prize | The rule above on Mon 21 Dec 2026 12:00 MYT; the Marketplace ticket link goes in `docs/bukti/marketplace-tiket.txt`; the MCP evidence is the external client call recorded for N9 |
| Repository | Added to «Try it out» only if the repository is public on submit day |
