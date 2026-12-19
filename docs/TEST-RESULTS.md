# Linkproof: test results

Live results of the installed app. Expected numbers = `docs/JUDGES.md` «Numbers you should see» (generated from
`tests/golden/`). Forge proof = `docs/bukti/j2/forge.txt`.

## Installations (J2, 12 Dec 2026)

| App | Environment | Site | Version | Proof |
|---|---|---|---|---|
| Judges' app `bb68df2b…` (Sharing link, no licence) | production | one-atlas-asus | 2 | `forge install list`, Up-to-date |
| Judges' app `bb68df2b…` | development | one-atlas-asus | 4 (4.1.0, no web trigger) | `forge install list`, Up-to-date |
| Listing app `d528bd8f…` (D48) | production | not installed | 2 | `forge deploy list -e production` |
| Judges' app, through the Sharing link | production | sasateguh-dev | — | pending: wakil items `k-104f2813` (link) → `k-b5b88b2e` (install + H1) |

## H1: install link to first share card (target ≤ 2 min)

Pending `k-b5b88b2e`: time from opening the install link on sasateguh-dev to the first share card, with screenshots in
`docs/bukti/h1/`.

## Five demo links on two sites

| Demo page | Expected (`JUDGES.md`) | one-atlas-asus (production) | sasateguh-dev (Sharing link) |
|---|---|---|---|
| `/demo/good` | Pass, 7 of 7 | pending `k-b5b88b2e` | pending `k-b5b88b2e` |
| `/demo/no-image` | Fail, preview image | pending `k-b5b88b2e` | pending `k-b5b88b2e` |
| `/demo/noindex` | Fail, search indexing | pending `k-b5b88b2e` | pending `k-b5b88b2e` |
| `/demo/robots-blocked` | Fail, robots.txt and preview bots | pending `k-b5b88b2e` | pending `k-b5b88b2e` |
| `/demo/bad-utm` | Fail, UTM tags | pending `k-b5b88b2e` | pending `k-b5b88b2e` |

The same five links ran through the deployed check function on development version 4 (gate G, D43): all five matched the
golden files (`docs/bukti/g/`). Production runs the same commit without the web trigger (D47), so the browser rows above are
filled by wakil item `k-b5b88b2e` (both sites), not by the agent.

## Real pages: the engine on the house corpus (J6a)

The five demo pages show each failure on purpose. To show the checks on pages nobody built for the demo, the engine ran over
every live public page the house owns on `*.sasateguh.com` (no client sites, no third-party brands). Spot checks by hand agree:
for example `pustaka` serves `Disallow: /` to every bot and `lafaz` sends `X-Robots-Tag: noindex, nofollow`. The Linkproof
page itself fails search indexing until launch on purpose (its waiting page is `noindex`).

<!-- korpus:start (scripts/korpus.mjs --write; do not edit by hand) -->
Run 2026-12-12 with the same engine the app runs (Node fetcher, same guards and limits), 19 links from
`docs/bukti/korpus/urls.txt`; raw results in `docs/bukti/korpus/results.json`.

| Check | Pass | Warning | Fail | Not run |
|---|---|---|---|---|
| Page status and redirects | 19 | 0 | 0 | 0 |
| Preview title and description | 17 | 2 | 0 | 0 |
| Preview image | 17 | 0 | 2 | 0 |
| Card type | 17 | 2 | 0 | 0 |
| Search indexing | 9 | 0 | 10 | 0 |
| robots.txt and preview bots | 16 | 0 | 3 | 0 |
| UTM tags (link only, not counted) | 0 | 0 | 19 | 0 |

Pages (UTM left out): **9 pass, 0 warning, 10 fail**; 2 of 19 links redirect.
Time per link: median 0.5 s, slowest 2.1 s (limit 10.0 s).

| Link | Page result | Not passing | Time |
|---|---|---|---|
| `https://sasateguh.com/` | Pass | — | 1.4 s |
| `https://www.sasateguh.com/` (1 redirect) | Pass | — | 0.5 s |
| `https://linkproof.sasateguh.com/` | Fail | Search indexing (Fail) | 0.5 s |
| `https://izin.sasateguh.com/` | Pass | — | 0.8 s |
| `https://pustaka.sasateguh.com/` | Fail | Search indexing (Fail); robots.txt and preview bots (Fail) | 0.6 s |
| `https://tambat.sasateguh.com/` | Pass | — | 0.6 s |
| `https://lafaz.sasateguh.com/` | Fail | Search indexing (Fail) | 0.5 s |
| `https://bayarkit.sasateguh.com/` | Fail | Search indexing (Fail) | 0.5 s |
| `https://semak-mypii.sasateguh.com/` | Fail | Preview title and description (Warning); Preview image (Fail); Card type (Warning); Search indexing (Fail); robots.txt and preview bots (Fail) | 0.3 s |
| `https://mypii.sasateguh.com/` | Pass | — | 0.7 s |
| `https://sampan.sasateguh.com/` | Pass | — | 0.4 s |
| `https://roadrisk.sasateguh.com/` | Fail | Search indexing (Fail) | 0.3 s |
| `https://mengaji.sasateguh.com/` (1 redirect) | Fail | Search indexing (Fail) | 0.7 s |
| `https://hadir.sasateguh.com/` | Fail | Search indexing (Fail); robots.txt and preview bots (Fail) | 0.5 s |
| `https://sisir.sasateguh.com/` | Pass | — | 0.4 s |
| `https://ruangvr.sasateguh.com/` | Fail | Preview title and description (Warning); Preview image (Fail); Card type (Warning); Search indexing (Fail) | 0.4 s |
| `https://kalis.sasateguh.com/` | Pass | — | 0.4 s |
| `https://amanah.sasateguh.com/` | Fail | Search indexing (Fail) | 0.4 s |
| `https://redah.sasateguh.com/` | Pass | — | 2.1 s |

Summary sentence (README, About): On 19 live public pages we own, Linkproof flagged 10 with a failing check (10 × Search indexing, 3 × robots.txt and preview bots, 2 × Preview image); each page was answered in at most 2.1 s (median 0.5 s, limit 10.0 s).
<!-- korpus:end -->

## Public pages: the engine on popular public sites (JG9)

The house corpus above is pages we own. For an independent sample, the same engine ran once over the home pages of a seeded
sample of popular public sites from an openly licensed list. These are home pages, not campaign pages; no site is named here
or in the raw data. The first draw of 400 gave 254 answered pages, under the 300 this run aims for, so the sample was
extended once with the same seed to 600 (the first 400 were not run again).

<!-- korpus-awam:start (scripts/korpus.mjs --write; do not edit by hand) -->
Run 2026-12-19 with the same engine the app runs (Node fetcher, same guards and limits): the home pages (`https://<domain>/`)
of 600 sites drawn with seed 20261219 from ranks 1–10000 of the Majestic Million snapshot of 2026-12-19
(sha256 `68aa867e96682bc6…`). List: Majestic Million CSV by Majestic 12, licensed under CC BY 3.0 Unported.
One engine run per page, at most 4 at a time, no retries, no crawling; the site's robots.txt was read first and
a site closing `/` to our user agent was not fetched. Raw results (rank + sha256 of the URL only, no host names) in
`docs/bukti/korpus-awam/results.json`; the sample in `docs/bukti/korpus-awam/sample.json`.

Tried **600**: answered **384**, skipped by robots.txt 13, robots.txt unreachable 89, page gave no usable answer 114.

| Check (answered pages) | Pass | Warning | Fail |
|---|---|---|---|
| Page status and redirects | 383 | 1 | 0 |
| Preview title and description | 220 | 153 | 11 |
| Preview image | 136 | 75 | 173 |
| Card type | 199 | 182 | 3 |
| Search indexing | 376 | 0 | 8 |
| robots.txt and preview bots | 381 | 0 | 3 |
| UTM tags (link only, not counted) | 0 | 0 | 384 |

Answered pages (UTM left out): **177 (46%) with at least one failing check**, 108 more with a warning only; 287 of 384 redirect.
Time per page: median 0.7 s, slowest 8.0 s.

Summary sentence (README, judge guide, About): On the home pages of 384 popular public sites, Linkproof found at least one failing check on 177 (46%), most often Preview image (173) and Preview title and description (11).
<!-- korpus-awam:end -->
